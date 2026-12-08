export const sources = [
  { id: 'vrt', name: 'VRT NWS', country: 'BE', domain: 'vrt.be', category: 'nieuws', note: 'Publieke omroep', feed: 'https://www.vrt.be/vrtnws/nl.rss.articles.xml' },
  { id: 'nos', name: 'NOS', country: 'NL', domain: 'nos.nl', category: 'nieuws', note: 'Publieke omroep', feed: 'https://feeds.nos.nl/nosnieuwsalgemeen' },
  { id: 'destandaard', name: 'De Standaard', country: 'BE', domain: 'standaard.be', category: 'nieuws', note: 'Nieuws en analyse' },
  { id: 'demorgen', name: 'De Morgen', country: 'BE', domain: 'demorgen.be', category: 'nieuws', note: 'Nieuws en opinie', feed: 'https://www.demorgen.be/nieuws/rss.xml' },
  { id: 'knack', name: 'Knack', country: 'BE', domain: 'knack.be', category: 'nieuws', note: 'Actualiteit en achtergrond', feed: 'https://www.knack.be/feed/' },
  { id: 'humo', name: 'Humo', country: 'BE', domain: 'humo.be', category: 'cultuur', note: 'Cultuur, interviews en reportage' },
  { id: 'apache', name: 'Apache', country: 'BE', domain: 'apache.be', category: 'onderzoek', note: 'Onderzoeksjournalistiek', feed: 'https://apache.be/feed' },
  { id: 'mo', name: 'MO*', country: 'BE', domain: 'mo.be', category: 'wereld', note: 'Mondiale journalistiek' },
  { id: 'tijd', name: 'De Tijd', country: 'BE', domain: 'tijd.be', category: 'economie', note: 'Economie en politiek' },
  { id: 'eos', name: 'Eos Wetenschap', country: 'BE', domain: 'eoswetenschap.eu', category: 'wetenschap', note: 'Wetenschap op mensenmaat', feed: 'https://www.eoswetenschap.eu/rss.xml' },
  { id: 'nrc', name: 'NRC', country: 'NL', domain: 'nrc.nl', category: 'nieuws', note: 'Nieuws en analyse', feed: 'https://www.nrc.nl/rss/' },
  { id: 'volkskrant', name: 'de Volkskrant', country: 'NL', domain: 'volkskrant.nl', category: 'nieuws', note: 'Nieuws en achtergrond' },
  { id: 'trouw', name: 'Trouw', country: 'NL', domain: 'trouw.nl', category: 'nieuws', note: 'Verdiepende journalistiek', feed: 'https://www.trouw.nl/nieuws/rss.xml' },
  { id: 'fd', name: 'FD', country: 'NL', domain: 'fd.nl', category: 'economie', note: 'Financieel-economisch' },
  { id: 'ftm', name: 'Follow the Money', country: 'NL', domain: 'ftm.nl', category: 'onderzoek', note: 'Onderzoeksjournalistiek' },
  { id: 'nieuwsuur', name: 'Nieuwsuur', country: 'NL', domain: 'nieuwsuur.nl', category: 'nieuws', note: 'Publieke duiding' },
  { id: 'correspondent', name: 'De Correspondent', country: 'NL', domain: 'decorrespondent.nl', category: 'achtergrond', note: 'Context en achtergrond' },
  { id: 'groene', name: 'De Groene Amsterdammer', country: 'NL', domain: 'groene.nl', category: 'achtergrond', note: 'Essay en reportage' },
  { id: 'vn', name: 'Vrij Nederland', country: 'NL', domain: 'vn.nl', category: 'achtergrond', note: 'Onderzoek en essay' },
  { id: 'historisch', name: 'Historisch Nieuwsblad', country: 'NL', domain: 'historischnieuwsblad.nl', category: 'geschiedenis', note: 'Geschiedenis en context' },
  { id: 'wib', name: 'Wetenschap in Beeld', country: 'NL', domain: 'wibnet.nl', category: 'wetenschap', note: 'Populairwetenschap' },
  { id: 'quest', name: 'Quest', country: 'NL', domain: 'quest.nl', category: 'wetenschap', note: 'Toegankelijke wetenschap' },
  { id: 'kennislink', name: 'NEMO Kennislink', country: 'NL', domain: 'nemosciencemuseum.nl', category: 'wetenschap', note: 'Wetenschapscommunicatie' }
];

export function selectedSources(ids) {
  const allowed = new Set((ids || '').split(',').filter(Boolean));
  return allowed.size ? sources.filter(source => allowed.has(source.id)) : sources;
}
