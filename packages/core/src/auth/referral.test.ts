import { describe, it, expect } from 'vitest';
import { parseReferralLink } from './referral';

describe('parseReferralLink', () => {
  it('returns null for empty input', () => {
    expect(parseReferralLink('')).toBeNull();
  });

  it('returns null for a non-URL string', () => {
    expect(parseReferralLink('not a url')).toBeNull();
    expect(parseReferralLink('::::')).toBeNull();
  });

  describe('Format 3 — OAuth token aliases', () => {
    it('parses ?t=TOKEN and preserves the param name', () => {
      const info = parseReferralLink('https://deriv.com/?t=abc123');
      expect(info).not.toBeNull();
      expect(info!.affiliateToken).toBe('abc123');
      expect(info!.affiliateTokenParam).toBe('t');
      expect(info!.utmCampaign).toBe('');
    });

    it('parses affiliate_token alias', () => {
      const info = parseReferralLink('https://deriv.com/?affiliate_token=tkn');
      expect(info).not.toBeNull();
      expect(info!.affiliateToken).toBe('tkn');
      expect(info!.affiliateTokenParam).toBe('affiliate_token');
    });

    it('parses sidi alias', () => {
      const info = parseReferralLink('https://deriv.com/?sidi=s123');
      expect(info).not.toBeNull();
      expect(info!.affiliateTokenParam).toBe('sidi');
      expect(info!.affiliateToken).toBe('s123');
    });

    it('parses ca alias', () => {
      const info = parseReferralLink('https://deriv.com/?ca=c456');
      expect(info).not.toBeNull();
      expect(info!.affiliateTokenParam).toBe('ca');
      expect(info!.affiliateToken).toBe('c456');
    });

    it('extracts utm_* params when present', () => {
      const info = parseReferralLink(
        'https://deriv.com/?t=tk&utm_source=affiliate_5&utm_medium=affiliate&utm_campaign=scaleo'
      );
      expect(info).not.toBeNull();
      expect(info!.affiliateToken).toBe('tk');
      expect(info!.utmSource).toBe('affiliate_5');
      expect(info!.utmMedium).toBe('affiliate');
      expect(info!.utmCampaign).toBe('scaleo');
    });

    it('gives the first alias priority when several are present', () => {
      // 't' is checked before 'affiliate_token'
      const info = parseReferralLink('https://deriv.com/?t=first&affiliate_token=second');
      expect(info).not.toBeNull();
      expect(info!.affiliateToken).toBe('first');
      expect(info!.affiliateTokenParam).toBe('t');
    });
  });

  describe('Format 1 — sidc (DynamicWorks)', () => {
    it('parses deriv.com/signup?sidc=TOKEN and forwards as t', () => {
      const info = parseReferralLink(
        'https://deriv.com/signup?sidc=SIDC_TOKEN&utm_campaign=dynamicworks'
      );
      expect(info).not.toBeNull();
      expect(info!.affiliateToken).toBe('SIDC_TOKEN');
      expect(info!.affiliateTokenParam).toBe('t');
      expect(info!.utmCampaign).toBe('dynamicworks');
    });

    it('defaults utmCampaign to dynamicworks when missing', () => {
      const info = parseReferralLink('https://deriv.com/signup?sidc=SIDC_TOKEN');
      expect(info).not.toBeNull();
      expect(info!.utmCampaign).toBe('dynamicworks');
    });

    it('captures utm_source and utm_medium when present', () => {
      const info = parseReferralLink(
        'https://deriv.com/signup?sidc=S&utm_source=src&utm_medium=med'
      );
      expect(info!.utmSource).toBe('src');
      expect(info!.utmMedium).toBe('med');
    });
  });

  describe('Format 2 — track.deriv.com path token', () => {
    it('parses track.deriv.com/_TOKEN_/1/', () => {
      const info = parseReferralLink('https://track.deriv.com/_MYTOKEN_/1/');
      expect(info).not.toBeNull();
      expect(info!.affiliateToken).toBe('MYTOKEN');
      expect(info!.affiliateTokenParam).toBe('t');
      expect(info!.utmCampaign).toBe('myaffiliates');
    });

    it('strips only leading/trailing underscores, not internal ones', () => {
      const info = parseReferralLink('https://track.deriv.com/_INNER_TOKEN_/1/');
      expect(info!.affiliateToken).toBe('INNER_TOKEN');
    });

    it('returns null when the path has no usable token segment', () => {
      // Only underscores -> empty after stripping
      const info = parseReferralLink('https://track.deriv.com/_/1/');
      expect(info).toBeNull();
    });
  });

  it('returns null when no recognized token is present', () => {
    expect(parseReferralLink('https://deriv.com/?foo=bar')).toBeNull();
    expect(parseReferralLink('https://example.com/')).toBeNull();
  });
});
