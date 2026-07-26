import { rights } from '../data/rights';

interface RightsSectionProps {
  lang: 'en' | 'sw';
}

const RIGHTS_SW = [
  {
    id: 'rights-never-switch-off',
    title: 'Haki zako hazizimiki',
    body: 'Kuwa na hali ya afya ya akili si sababu ya kumnyima mtu haki zake za binadamu na uhuru wa kimsingi. Matakwa na mapendekezo ya mtumiaji wa huduma lazima yaheshimiwe.',
    source: 'KNCHR, Taarifa ya Siku ya Afya ya Akili Duniani, 2023',
  },
  {
    id: 'rights-accessible-care',
    title: 'Huduma unayoweza kuifikia',
    body: 'Sheria ya Marekebisho ya Afya ya Akili, 2022 inatoa haki ya huduma ya afya ya kimwili na kiakili inayofaa, ya bei nafuu, na inayofikika — pamoja na ushauri nasaha, ukarabati, na msaada wa baada ya huduma.',
    source: 'Sheria ya Marekebisho ya Afya ya Akili, 2022',
  },
  {
    id: 'rights-substance-suicidal',
    title: 'Matumizi ya dawa za kulevya na mawazo ya kujiua yanahusika',
    body: 'Sheria ya 2022 ilipanua ulinzi: inashughulikia watu waliogunduliwa na ugonjwa wa kutumia pombe au dawa za kulevya, na watu wanaopitia mawazo au tabia ya kujiua.',
    source: 'Sheria ya Marekebisho ya Afya ya Akili, 2022',
  },
  {
    id: 'rights-no-shackling',
    title: 'Hakuna pingu. Hakuna kizuizi kisicho na kikomo.',
    body: 'KNCHR inadai mwisho wa kuzuia au kupiga pingu watu wenye mahitaji ya huduma ya afya ya akili — ikiwemo na familia, vituo vya afya au mashirika ya kidini. Mwaka 2022 Mahakama Kuu ilikataza kizuizi "kwa ruhusa ya Rais".',
    source: 'KNCHR 2023; Kimaru & wengine 17 dhidi ya Mwanasheria Mkuu',
  },
  {
    id: 'rights-legal-capacity',
    title: 'Haki ya kuamua, na msaada',
    body: 'Uwezo wa kisheria unamaanisha kutambuliwa kama mtu anayeweza kufanya maamuzi kuhusu maisha yake mwenyewe. Wataalamu na walezi wanaombwa kusaidia maamuzi hayo — si kuyabadilisha.',
    source: 'KNCHR, Taarifa ya Siku ya Afya ya Akili Duniani, 2023',
  },
  {
    id: 'rights-not-unusual',
    title: 'Wewe si wa ajabu',
    body: "Takriban Mkenya 1 kati ya 10 anaishi na hali ya kawaida ya afya ya akili, na hadi robo ya watu wanaonekana kama wagonjwa wa nje katika vituo vya afya vya jumla. Magonjwa ya akili yanachangia 13% ya mzigo wote wa magonjwa nchini.",
    source: 'Ripoti ya Taskforce ya Afya ya Akili, 2020',
  },
];

export default function RightsSection({ lang }: RightsSectionProps) {
  const items = lang === 'sw' ? RIGHTS_SW : rights;

  return (
    <section aria-labelledby="rights-heading">
      <h2 className="section__title" id="rights-heading">
        {lang === 'sw' ? 'Haki zako kwa muhtasari' : 'Your rights at a glance'}
      </h2>
      <p className="section__intro">
        {lang === 'sw'
          ? 'Kila haki hapa chini imethibitishwa na nyaraka rasmi za Kenya. Bonyeza Amani ukitaka kuelewa zaidi.'
          : 'Every right below is sourced from verified Kenyan documents. Ask Amani if you want to understand any of them better.'}
      </p>
      <ul className="rights__grid">
        {items.map((right) => (
          <li className="right" key={right.id} id={right.id}>
            <h3>{right.title}</h3>
            <p>{right.body}</p>
            <p className="right__source">{right.source}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
