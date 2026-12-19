import crypto from 'crypto';

const DEFAULT_ITERATIONS = 100_000;
const LEGACY_ITERATIONS = 1_000;

export class CryptoHelper {
  public hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto
      .pbkdf2Sync(password, salt, DEFAULT_ITERATIONS, 64, 'sha256')
      .toString('hex');
    return `${DEFAULT_ITERATIONS}$${salt}:${hash}`;
  }

  public comparePassword(password: string, storedHash: string): boolean {
    let iterations = LEGACY_ITERATIONS;
    let payload = storedHash;
    const dollarIndex = storedHash.indexOf('$');
    if (dollarIndex > 0) {
      const parsedIter = Number(storedHash.slice(0, dollarIndex));
      if (!Number.isInteger(parsedIter) || parsedIter < 1_000 || parsedIter > 1_000_000) {
        return false;
      }
      iterations = parsedIter;
      payload = storedHash.slice(dollarIndex + 1);
    }

    const [salt, hash] = payload.split(':');
    if (!salt || !hash) return false;
    const verifyHash = crypto
      .pbkdf2Sync(password, salt, iterations, 64, 'sha256')
      .toString('hex');
    const hashBuf = Buffer.from(hash, 'hex');
    const verifyBuf = Buffer.from(verifyHash, 'hex');
    if (hashBuf.length !== verifyBuf.length) return false;
    return crypto.timingSafeEqual(hashBuf, verifyBuf);
  }

  public generateToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }
}

export const cryptoHelper = new CryptoHelper();
export const hashPassword = (password: string): string =>
  cryptoHelper.hashPassword(password);
export const comparePassword = (password: string, storedHash: string): boolean =>
  cryptoHelper.comparePassword(password, storedHash);
export const generateCryptoToken = (length: number = 32): string =>
  cryptoHelper.generateToken(length);
