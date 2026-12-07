/* Campaign products: only an ASIN or an Amazon product link is accepted. */
import { describe, expect, it } from 'vitest';
import { parseProduct } from '@/lib/server/records';

describe('parseProduct', () => {
  it('takes a bare ASIN', () => expect(parseProduct(' b0d7k2qw4l ')).toBe('B0D7K2QW4L'));
  it.each([
    'https://www.amazon.com/dp/B0D7K2QW4L',
    'https://www.amazon.com/Vitamin-Serum/dp/B0D7K2QW4L/ref=sr_1_1?keywords=x',
    'https://amazon.co.uk/gp/product/B0D7K2QW4L',
    'https://www.amazon.de/gp/aw/d/B0D7K2QW4L?th=1',
  ])('reads the ASIN from %s', (u) => expect(parseProduct(u)).toBe('B0D7K2QW4L'));
  it.each([
    'http://www.amazon.com/dp/B0D7K2QW4L',
    'https://amazon.com.evil.example/dp/B0D7K2QW4L',
    'https://evil.example/?u=amazon.com/dp/B0D7K2QW4L',
    'https://www.amazon.com/s?k=serum',
    'javascript:alert(1)',
    'B0D7K2QW4',
  ])('refuses %s', (u) => expect(() => parseProduct(u)).toThrow());
});
