import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFeed } from './server.js';

test('parseFeed leest RSS-items', () => {
  const items = parseFeed('<rss><channel><item><title><![CDATA[Een &amp; twee]]></title><link>https://voorbeeld.be/a</link><description>Samenvatting</description><pubDate>Fri, 01 Jan 2026 10:00:00 GMT</pubDate></item></channel></rss>', { name: 'Voorbeeld' });
  assert.equal(items[0].title, 'Een & twee');
  assert.equal(items[0].source.name, 'Voorbeeld');
});
