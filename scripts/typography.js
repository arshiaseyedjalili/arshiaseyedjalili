/**
 * ArshiaAi 3D GitHub Profile Studio — Zero-Dependency TrueType (.ttf) to SVG <path> Engine
 * Parses OpenType/TrueType binary tables (head, maxp, hhea, hmtx, cmap, loca, glyf)
 * directly in Node.js to convert display headlines into crisp, self-contained SVG <path> vectors.
 * Zero external Google Fonts, zero CSP violations, 100% deterministic across all OS/browsers.
 */

const fs = require('fs');
const path = require('path');

class TrueTypeVectorizer {
  constructor(ttfPath) {
    this.buf = fs.readFileSync(ttfPath);
    this.tables = {};
    const numTables = this.buf.readUInt16BE(4);
    for (let i = 0; i < numTables; i++) {
      const rec = 12 + i * 16;
      const tag = this.buf.toString('ascii', rec, rec + 4);
      const offset = this.buf.readUInt32BE(rec + 8);
      const length = this.buf.readUInt32BE(rec + 12);
      this.tables[tag] = { offset, length };
    }

    const head = this.tables.head.offset;
    this.unitsPerEm = this.buf.readUInt16BE(head + 18);
    this.indexToLocFormat = this.buf.readInt16BE(head + 50);

    const maxp = this.tables.maxp.offset;
    this.numGlyphs = this.buf.readUInt16BE(maxp + 4);

    const hhea = this.tables.hhea.offset;
    this.ascender = this.buf.readInt16BE(hhea + 4);
    this.descender = this.buf.readInt16BE(hhea + 6);
    this.numOfLongHorMetrics = this.buf.readUInt16BE(hhea + 34);

    this.cmapSubtable = this._findCmapFormat4();
    this.glyphCache = new Map();
  }

  _findCmapFormat4() {
    const cmap = this.tables.cmap.offset;
    const count = this.buf.readUInt16BE(cmap + 2);
    let bestOffset = null;
    for (let i = 0; i < count; i++) {
      const rec = cmap + 4 + i * 8;
      const platformId = this.buf.readUInt16BE(rec);
      const encodingId = this.buf.readUInt16BE(rec + 2);
      const subOffset = cmap + this.buf.readUInt32BE(rec + 4);
      const format = this.buf.readUInt16BE(subOffset);
      if (format === 4) {
        if ((platformId === 3 && encodingId === 1) || platformId === 0) {
          return subOffset;
        }
        bestOffset = subOffset;
      }
    }
    if (!bestOffset) throw new Error('TTF font missing cmap format 4 subtable');
    return bestOffset;
  }

  charToGlyphId(codePoint) {
    const sub = this.cmapSubtable;
    const segCountX2 = this.buf.readUInt16BE(sub + 6);
    const segCount = segCountX2 >> 1;
    const endCountBase = sub + 14;
    const startCountBase = endCountBase + segCountX2 + 2;
    const idDeltaBase = startCountBase + segCountX2;
    const idRangeOffsetBase = idDeltaBase + segCountX2;

    for (let i = 0; i < segCount; i++) {
      const endCode = this.buf.readUInt16BE(endCountBase + i * 2);
      if (codePoint <= endCode) {
        const startCode = this.buf.readUInt16BE(startCountBase + i * 2);
        if (codePoint < startCode) return 0;
        const idDelta = this.buf.readInt16BE(idDeltaBase + i * 2);
        const idRangeOffset = this.buf.readUInt16BE(idRangeOffsetBase + i * 2);
        if (idRangeOffset === 0) {
          return (codePoint + idDelta) & 0xffff;
        }
        const glyphIndexAddr =
          idRangeOffsetBase + i * 2 + idRangeOffset + (codePoint - startCode) * 2;
        const rawGid = this.buf.readUInt16BE(glyphIndexAddr);
        return rawGid === 0 ? 0 : (rawGid + idDelta) & 0xffff;
      }
    }
    return 0;
  }

  getAdvanceWidth(gid) {
    const hmtx = this.tables.hmtx.offset;
    const idx = gid < this.numOfLongHorMetrics ? gid : this.numOfLongHorMetrics - 1;
    return this.buf.readUInt16BE(hmtx + idx * 4);
  }

  _getGlyphLoc(gid) {
    const loca = this.tables.loca.offset;
    if (this.indexToLocFormat === 0) {
      const o1 = this.buf.readUInt16BE(loca + gid * 2) * 2;
      const o2 = this.buf.readUInt16BE(loca + (gid + 1) * 2) * 2;
      return [o1, o2];
    }
    const o1 = this.buf.readUInt32BE(loca + gid * 4);
    const o2 = this.buf.readUInt32BE(loca + (gid + 1) * 4);
    return [o1, o2];
  }

  getGlyphContours(gid) {
    if (this.glyphCache.has(gid)) return this.glyphCache.get(gid);
    const [o1, o2] = this._getGlyphLoc(gid);
    if (o1 === o2) {
      this.glyphCache.set(gid, []);
      return [];
    }

    const gOff = this.tables.glyf.offset + o1;
    const numContours = this.buf.readInt16BE(gOff);
    let contours = [];

    if (numContours >= 0) {
      contours = this._parseSimpleGlyph(gOff, numContours);
    } else {
      contours = this._parseCompositeGlyph(gOff);
    }

    this.glyphCache.set(gid, contours);
    return contours;
  }

  _parseSimpleGlyph(gOff, numContours) {
    if (numContours === 0) return [];
    const endPts = [];
    let p = gOff + 10;
    for (let i = 0; i < numContours; i++) {
      endPts.push(this.buf.readUInt16BE(p));
      p += 2;
    }
    const instructionLen = this.buf.readUInt16BE(p);
    p += 2 + instructionLen;

    const numPoints = endPts[numContours - 1] + 1;
    const flags = new Uint8Array(numPoints);
    for (let i = 0; i < numPoints; i++) {
      const flag = this.buf[p++];
      flags[i] = flag;
      if (flag & 0x08) {
        let repeat = this.buf[p++];
        while (repeat-- > 0 && i + 1 < numPoints) {
          flags[++i] = flag;
        }
      }
    }

    const xs = new Int16Array(numPoints);
    let x = 0;
    for (let i = 0; i < numPoints; i++) {
      const f = flags[i];
      if (f & 0x02) {
        const dx = this.buf[p++];
        x += f & 0x10 ? dx : -dx;
      } else if (!(f & 0x10)) {
        x += this.buf.readInt16BE(p);
        p += 2;
      }
      xs[i] = x;
    }

    const ys = new Int16Array(numPoints);
    let y = 0;
    for (let i = 0; i < numPoints; i++) {
      const f = flags[i];
      if (f & 0x04) {
        const dy = this.buf[p++];
        y += f & 0x20 ? dy : -dy;
      } else if (!(f & 0x20)) {
        y += this.buf.readInt16BE(p);
        p += 2;
      }
      ys[i] = y;
    }

    const contours = [];
    let start = 0;
    for (let c = 0; c < numContours; c++) {
      const end = endPts[c];
      const pts = [];
      for (let i = start; i <= end; i++) {
        pts.push({ x: xs[i], y: ys[i], on: Boolean(flags[i] & 0x01) });
      }
      contours.push(pts);
      start = end + 1;
    }
    return contours;
  }

  _parseCompositeGlyph(gOff) {
    let p = gOff + 10;
    const allContours = [];
    let flags = 0x20;

    while (flags & 0x20) {
      flags = this.buf.readUInt16BE(p);
      const subGid = this.buf.readUInt16BE(p + 2);
      p += 4;

      let dx = 0;
      let dy = 0;
      if (flags & 0x01) {
        if (flags & 0x02) {
          dx = this.buf.readInt16BE(p);
          dy = this.buf.readInt16BE(p + 2);
        }
        p += 4;
      } else {
        if (flags & 0x02) {
          dx = this.buf.readInt8(p);
          dy = this.buf.readInt8(p + 1);
        }
        p += 2;
      }

      let a = 1, b = 0, c = 0, d = 1;
      if (flags & 0x08) {
        a = d = this.buf.readInt16BE(p) / 16384;
        p += 2;
      } else if (flags & 0x40) {
        a = this.buf.readInt16BE(p) / 16384;
        d = this.buf.readInt16BE(p + 2) / 16384;
        p += 4;
      } else if (flags & 0x80) {
        a = this.buf.readInt16BE(p) / 16384;
        b = this.buf.readInt16BE(p + 2) / 16384;
        c = this.buf.readInt16BE(p + 4) / 16384;
        d = this.buf.readInt16BE(p + 6) / 16384;
        p += 8;
      }

      const subContours = this.getGlyphContours(subGid);
      for (const contour of subContours) {
        allContours.push(
          contour.map((pt) => ({
            x: a * pt.x + c * pt.y + dx,
            y: b * pt.x + d * pt.y + dy,
            on: pt.on,
          }))
        );
      }
    }
    return allContours;
  }

  /**
   * Converts a string into a crisp SVG <path d="..."/> string.
   */
  textToPathD(text, { x = 0, y = 0, fontSize = 48, letterSpacing = 0, align = 'left' } = {}) {
    const scale = fontSize / this.unitsPerEm;
    const glyphs = [];
    let totalWidth = 0;

    for (let i = 0; i < text.length; i++) {
      const cp = text.codePointAt(i);
      if (cp > 0xffff) i++;
      const gid = this.charToGlyphId(cp);
      const adv = this.getAdvanceWidth(gid) * scale;
      glyphs.push({ gid, adv });
      totalWidth += adv + (i < text.length - 1 ? letterSpacing : 0);
    }

    let cursorX = x;
    if (align === 'center') cursorX = x - totalWidth / 2;
    else if (align === 'right') cursorX = x - totalWidth;

    const cmds = [];
    const r = (v) => Number(v.toFixed(2));

    for (let idx = 0; idx < glyphs.length; idx++) {
      const { gid, adv } = glyphs[idx];
      const contours = this.getGlyphContours(gid);

      for (const rawPts of contours) {
        if (rawPts.length === 0) continue;

        // Expand implied on-curve midpoints between consecutive off-curve points
        const expanded = [];
        for (let i = 0; i < rawPts.length; i++) {
          const curr = rawPts[i];
          const next = rawPts[(i + 1) % rawPts.length];
          expanded.push(curr);
          if (!curr.on && !next.on) {
            expanded.push({
              x: (curr.x + next.x) / 2,
              y: (curr.y + next.y) / 2,
              on: true,
            });
          }
        }

        // Ensure first point is on-curve
        let firstOn = expanded.findIndex((pt) => pt.on);
        if (firstOn === -1) continue;
        const ordered =
          firstOn === 0
            ? expanded
            : [...expanded.slice(firstOn), ...expanded.slice(0, firstOn)];

        const tx = (px) => r(cursorX + px * scale);
        const ty = (py) => r(y - py * scale);

        cmds.push(`M${tx(ordered[0].x)} ${ty(ordered[0].y)}`);
        let i = 1;
        while (i < ordered.length) {
          const pt = ordered[i];
          if (pt.on) {
            cmds.push(`L${tx(pt.x)} ${ty(pt.y)}`);
            i++;
          } else {
            const next = ordered[(i + 1) % ordered.length];
            cmds.push(`Q${tx(pt.x)} ${ty(pt.y)} ${tx(next.x)} ${ty(next.y)}`);
            i += 2;
          }
        }
        cmds.push('Z');
      }

      cursorX += adv + letterSpacing;
    }

    return {
      d: cmds.join(''),
      width: Number(totalWidth.toFixed(2)),
    };
  }
}

function resolveFontPath(candidates) {
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function loadStudioFonts() {
  const displayPath = resolveFontPath([
    'C:/Windows/Fonts/segoeuib.ttf',
    'C:/Windows/Fonts/bahnschrift.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
  ]);

  const techPath = resolveFontPath([
    'C:/Windows/Fonts/bahnschrift.ttf',
    'C:/Windows/Fonts/consolab.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',
  ]);

  const monoPath = resolveFontPath([
    'C:/Windows/Fonts/consolab.ttf',
    'C:/Windows/Fonts/consola.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',
  ]);

  if (!displayPath) throw new Error('No compatible TrueType font found on system');

  return {
    display: new TrueTypeVectorizer(displayPath),
    tech: new TrueTypeVectorizer(techPath || displayPath),
    mono: new TrueTypeVectorizer(monoPath || displayPath),
  };
}

module.exports = { TrueTypeVectorizer, loadStudioFonts };
