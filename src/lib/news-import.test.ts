import { describe, expect, it } from 'vitest';
import { newsCategory, parseAgriculturalFeed } from './news-import.server';

describe('agricultural news ingestion', () => {
  it('keeps the official link, real publication date, summary and supplied image', () => {
    const items = parseAgriculturalFeed(`<?xml version="1.0"?><rss><channel><item><title>New drought-tolerant bean results</title><link>https://news.naro.go.ug/bean-results?utm_source=feed</link><pubDate>Tue, 10 Nov 2026 08:30:00 GMT</pubDate><description><![CDATA[<p>Researchers released <strong>plot results</strong> for review.</p>]]></description><enclosure url="https://news.naro.go.ug/bean.jpg" type="image/jpeg" /></item></channel></rss>`);
    expect(items).toEqual([{ title: 'New drought-tolerant bean results', url: 'https://news.naro.go.ug/bean-results', published: '2026-11-10T08:30:00.000Z', summary: 'Researchers released plot results for review.', image: 'https://news.naro.go.ug/bean.jpg' }]);
  });

  it('reads official Atom links without accepting a future publication date', () => {
    const atom = `<feed><entry><title>Regional programme</title><link rel="alternate" href="https://www.eac.int/programme" /><published>2026-11-12T09:00:00Z</published><summary>Programme details.</summary></entry><entry><title>Future story</title><link href="https://www.eac.int/future" /><published>2099-01-01T00:00:00Z</published><summary>Not yet published.</summary></entry></feed>`;
    expect(parseAgriculturalFeed(atom).map((item) => item.title)).toEqual(['Regional programme']);
  });

  it('classifies actual subject matter without treating news as investment advice', () => {
    expect(newsCategory('Poultry vaccination study', 'Animal health researchers', 'Crop Farming')).toBe('Livestock and Poultry');
    expect(newsCategory('Coffee export report', 'Regional trade data', 'Crop Farming')).toBe('Agricultural Markets and Trade');
  });
});
