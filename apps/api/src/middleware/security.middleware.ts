import { NextFunction, Request, Response } from 'express';

const SQL_PATTERNS: RegExp[] = [
  /(\bunion\b\s+\bselect\b)/i,
  /(\bselect\b.+\bfrom\b.+\bwhere\b)/i,
  /(\bdrop\b\s+\b(table|database|schema)\b)/i,
  /(\balter\b\s+\btable\b)/i,
  /(\btruncate\b\s+\btable\b)/i,
  /(\binsert\b\s+\binto\b.+\bvalues\b)/i,
  /(\bdelete\b\s+\bfrom\b)/i,
  /(\bupdate\b.+\bset\b)/i,
  /(;\s*(drop|delete|insert|update|alter|exec|execute)\b)/i,
  /(\bor\b\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?)/i,
  /(\band\b\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?)/i,
  /(\b(sleep|benchmark|waitfor\s+delay)\s*\()/i,
];

const XSS_PATTERNS: RegExp[] = [
  /<\s*script\b[^>]*>/i,
  /<\/\s*script\s*>/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*(text\/html|image\/svg\+xml)/i,
  /<[a-z][^>]*\bon[a-z]+\s*=/i,
  /\bon(error|load|click|mouseover|focus|blur|submit|toggle|animationstart|pointerenter)\s*=/i,
  /<\s*(iframe|object|embed|svg|math|details|link|meta|base|style)\b/i,
];

interface NumericRule {
  min: number;
  max: number;
  integer?: boolean;
}

const NUMERIC_RULES: Record<string, NumericRule> = {
  nominal: { min: 0, max: 12_000_000_000 },
  saldo: { min: 0, max: 12_000_000_000 },
  harga: { min: 0, max: 1_000_000_000 },
  hargaPerChild: { min: 0, max: 1_000_000_000 },
  discountPercent: { min: 1, max: 100, integer: true },
  rating: { min: 1, max: 5 },
  jumlahDewasa: { min: 1, max: 100, integer: true },
  jumlahAnak: { min: 0, max: 100, integer: true },
  jumlahKamar: { min: 1, max: 100, integer: true },
  maxKasur: { min: 1, max: 100, integer: true },
  maxAdult: { min: 1, max: 100, integer: true },
  maxChild: { min: 0, max: 100, integer: true },
  maxKamar: { min: 1, max: 100, integer: true },
  umurPenginapan: { min: 1, max: 500, integer: true },
};

export class SecurityGuard {
  public handle = (
    req: Request,
    res: Response,
    next: NextFunction,
  ): void | Response => {
    const bodyError = this.inspectValue(req.body, 'body');
    if (bodyError) {
      return res.status(400).json({ success: false, message: bodyError });
    }

    const queryError = this.inspectValue(req.query, 'query');
    if (queryError) {
      return res.status(400).json({ success: false, message: queryError });
    }

    const paramsError = this.inspectValue(req.params, 'params');
    if (paramsError) {
      return res.status(400).json({ success: false, message: paramsError });
    }

    return next();
  };

  private inspectValue(value: unknown, fieldName: string, depth = 0): string | null {
    if (depth > 8 || value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      if (this.isSqlInjection(value)) {
        return `Blocked unsafe SQL pattern in ${fieldName}.`;
      }
      if (this.isXssPayload(value)) {
        return `Blocked unsafe script pattern in ${fieldName}.`;
      }
      const numericRule = NUMERIC_RULES[fieldName];
      if (numericRule && value.trim() !== '') {
        const parsed = Number(value);
        return this.checkBounds(parsed, fieldName, numericRule);
      }
      return null;
    }

    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        return `Invalid numeric value in ${fieldName}.`;
      }
      const numericRule = NUMERIC_RULES[fieldName];
      if (numericRule) {
        return this.checkBounds(value, fieldName, numericRule);
      }
      return null;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        const err = this.inspectValue(item, fieldName, depth + 1);
        if (err) return err;
      }
      return null;
    }

    if (typeof value === 'object') {
      for (const [key, nested] of Object.entries(
        value as Record<string, unknown>,
      )) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
          return 'Forbidden object property detected.';
        }
        const err = this.inspectValue(nested, key, depth + 1);
        if (err) return err;
      }
    }

    return null;
  }

  private checkBounds(
    num: number,
    fieldName: string,
    rule: NumericRule,
  ): string | null {
    if (!Number.isFinite(num)) {
      return `Invalid numeric value for ${fieldName}.`;
    }
    if (rule.integer && !Number.isInteger(num)) {
      return `${fieldName} must be an integer.`;
    }
    if (num < rule.min || num > rule.max) {
      return `${fieldName} must be between ${rule.min} and ${rule.max}.`;
    }
    return null;
  }

  private isSqlInjection(input: string): boolean {
    return SQL_PATTERNS.some((pattern) => pattern.test(input));
  }

  private isXssPayload(input: string): boolean {
    return XSS_PATTERNS.some((pattern) => pattern.test(input));
  }
}

export const securityGuard = new SecurityGuard();
