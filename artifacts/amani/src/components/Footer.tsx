interface FooterProps {
  lang: 'en' | 'sw';
}

export default function Footer({ lang }: FooterProps) {
  if (lang === 'sw') {
    return (
      <footer className="footer">
        <div className="shell footer__inner">
          <p>
            <strong>Inatoka wapi.</strong> Kila kitu Amani anachosema kinazingatiwa kwenye nyaraka mbili: taarifa ya Siku ya Afya ya Akili Duniani ya Tume ya Taifa ya Haki za Binadamu Kenya (KNCHR) ya tarehe 10 Oktoba 2023, na Ripoti ya Taskforce ya Afya ya Akili, 2020.
          </p>
          <p>
            Amani ni msaidizi, si daktari wala mwanasheria. Anaweza kueleza haki, huduma na mahali pa kuanza — hawezi kumtambua mtu magonjwa wala kutoa ushauri wa kimatibabu au kisheria.
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <p>
          <strong>Where this comes from.</strong> Everything Amani says is grounded
          in two documents: the Kenya National Commission on Human Rights&rsquo; World
          Mental Health Day statement of 10 October 2023, and the Report of the Taskforce
          on Mental Health, 2020.
        </p>
        <p>
          Amani is an assistant, not a doctor and not a lawyer. It can explain rights,
          services and where to start — it can&rsquo;t diagnose anyone or give medical
          or legal advice.
        </p>
      </div>
    </footer>
  );
}
