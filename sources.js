export const sources = [
  { id: 'vrt', name: 'VRT NWS', country: 'BE', domain: 'vrt.be', note: 'Publieke omroep' },
  { id: 'destandaard', name: 'De Standaard', country: 'BE', domain: 'standaard.be', note: 'Nieuws en analyse' },
  { id: 'demorgen', name: 'De Morgen', country: 'BE', domain: 'demorgen.be', note: 'Nieuws en opinie' },
  { id: 'knack', name: 'Knack', country: 'BE', domain: 'knack.be', note: 'Actualiteit en achtergrond' },
  { id: 'apache', name: 'Apache', country: 'BE', domain: 'apache.be', note: 'Onafhankelijke onderzoeksjournalistiek' },
  { id: 'mo', name: 'MO*', country: 'BE', domain: 'mo.be', note: 'Mondiale journalistiek' },
  { id: 'tijd', name: 'De Tijd', country: 'BE', domain: 'tijd.be', note: 'Economie en politiek' },
  { id: 'nrc', name: 'NRC', country: 'NL', domain: 'nrc.nl', note: 'Nieuws en analyse' },
  { id: 'volkskrant', name: 'de Volkskrant', country: 'NL', domain: 'volkskrant.nl', note: 'Nieuws en achtergrond' },
  { id: 'trouw', name: 'Trouw', country: 'NL', domain: 'trouw.nl', note: 'Verdiepende journalistiek' },
  { id: 'fd', name: 'FD', country: 'NL', domain: 'fd.nl', note: 'Financieel-economisch' },
  { id: 'ftm', name: 'Follow the Money', country: 'NL', domain: 'ftm.nl', note: 'Onderzoeksjournalistiek' },
  { id: 'nieuwsuur', name: 'Nieuwsuur', country: 'NL', domain: 'nieuwsuur.nl', note: 'Publieke duiding' },
  { id: 'correspondent', name: 'De Correspondent', country: 'NL', domain: 'decorrespondent.nl', note: 'Context en achtergrond' }
];

export function selectedSources(ids) {
  const allowed = new Set((ids || '').split(',').filter(Boolean));
  return allowed.size ? sources.filter(source => allowed.has(source.id)) : sources;
}
