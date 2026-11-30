// Generates the static Werklinks site (NL + EN) into dist/.
// Usage: node build.mjs
import { mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SITE = 'https://werklinks.nl';
const OUT = 'dist';
const YEAR = new Date().getFullYear();

const icons = {
  clean: '<svg viewBox="0 0 24 24"><path d="M3 21h18M6 21V10l6-6 6 6v11"/><path d="M10 21v-6h4v6"/></svg>',
  window: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M4 12h16"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/></svg>',
  tool: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M4 7h13l-3-3M20 17H7l3 3"/></svg>',
  leaf: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/></svg>',
  one: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>'
};

const logo = `<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#0f6b57"/><path d="M9 17.5a4.5 4.5 0 0 1 0-6.4l2.6-2.6a4.5 4.5 0 0 1 6.4 6.4l-1.2 1.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M23 14.5a4.5 4.5 0 0 1 0 6.4l-2.6 2.6a4.5 4.5 0 0 1-6.4-6.4l1.2-1.2" fill="none" stroke="#f2a93b" stroke-width="2.4" stroke-linecap="round"/></svg>`;

// ---------- content ----------
const L = {
  nl: {
    code: 'nl', prefix: '', other: 'en', otherLabel: 'EN', otherName: 'English',
    paths: { home: '/', services: '/diensten/', quote: '/offerte/', about: '/over-ons/', contact: '/contact/', privacy: '/privacy/', thanks: '/bedankt/', partner: '/partner-worden/' },
    nav: { home: 'Home', services: 'Diensten', about: 'Over ons', contact: 'Contact', quote: 'Offerte aanvragen', partner: 'Voor vakbedrijven' },
    tagline: 'Schoonmaak en vastgoedonderhoud in regio Utrecht, geregeld via één aanspreekpunt.',
    footer: { services: 'Diensten', company: 'Werklinks', contact: 'Contact', area: 'Werkgebied: Utrecht, Nieuwegein, Houten, Zeist, De Bilt, IJsselstein en omgeving.', rights: 'Alle rechten voorbehouden.', legal: 'Werklinks is een handelsnaam van Skill Wave · KvK 97054763' },
    services: [
      { icon: 'clean', title: 'Kantoor- en bedrijfsschoonmaak', text: 'Periodieke schoonmaak van kantoren, praktijkruimtes en bedrijfspanden. Wekelijks, tweewekelijks of op uw eigen schema.', bullets: ['Werkplekken, sanitair en keukens', 'Vloeronderhoud', 'Vaste schoonmaker waar mogelijk'] },
      { icon: 'swap', title: 'Trappenhuis- en VvE-schoonmaak', text: 'Schone entrees, trappenhuizen en gemeenschappelijke ruimtes voor VvE’s en vastgoedbeheerders.', bullets: ['Vast schoonmaakrooster', 'Glas in entree en liftdeuren', 'Rapportage per bezoek'] },
      { icon: 'key', title: 'Oplever- en eindschoonmaak', text: 'Woning of pand grondig schoon bij verhuizing, oplevering of tussen twee huurders in.', bullets: ['Keuken, badkamer en sanitair', 'Ramen binnen en kozijnen', 'Klaar voor de volgende huurder'] },
      { icon: 'window', title: 'Glasbewassing', text: 'Glasbewassing voor kantoren, winkels, woningen en complexen, eenmalig of als abonnement.', bullets: ['Binnen- en buitenzijde', 'Ook op hoogte', 'Abonnement mogelijk'] },
      { icon: 'tool', title: 'Klein onderhoud en reparaties', text: 'Kleine klussen en reparaties voor verhuurders en bedrijven, zonder dat u zelf vakmensen hoeft te zoeken.', bullets: ['Hang- en sluitwerk', 'Kleine reparaties en montage', 'Snel ingepland'] },
      { icon: 'leaf', title: 'Mutatie- en tuinonderhoud', text: 'Een woning snel weer verhuurklaar, en tuinen en buitenruimtes netjes onderhouden.', bullets: ['Mutatieonderhoud tussen huurders', 'Tuin- en groenonderhoud', 'Combinatie met schoonmaak'] }
    ],
    home: {
      title: 'Werklinks | Schoonmaak en onderhoud regio Utrecht',
      desc: 'Werklinks regelt schoonmaak en vastgoedonderhoud in regio Utrecht via betrouwbare, gescreende vakbedrijven. Eén aanspreekpunt en een offerte binnen 24 uur.',
      eyebrow: 'Regio Utrecht',
      h1: 'Schoonmaak en onderhoud, zonder gedoe geregeld',
      lead: 'Werklinks koppelt u aan betrouwbare schoonmaak- en onderhoudsbedrijven uit de regio. Wij verzorgen de offerte, de planning en de controle. U heeft één aanspreekpunt.',
      ctaPrimary: 'Gratis offerte aanvragen', ctaSecondary: 'Bekijk diensten',
      checks: ['Offerte binnen 24 uur (werkdagen)', 'Gescreende vakbedrijven uit de regio', 'Wij controleren of het werk goed is uitgevoerd'],
      cardTitle: 'Zo werkt het',
      steps: [['Vraag aan', 'Vertel ons wat u nodig heeft via het formulier.'], ['Ontvang een offerte', 'Binnen 24 uur een duidelijke prijs.'], ['Wij regelen het', 'Wij plannen het werk in en volgen het op.']],
      servicesH: 'Onze diensten', servicesP: 'Van wekelijkse kantoorschoonmaak tot een woning die snel weer verhuurklaar moet zijn.',
      whyH: 'Waarom Werklinks?',
      why: [
        { icon: 'one', title: 'Eén aanspreekpunt', text: 'Geen losse afspraken met verschillende bedrijven. U regelt alles via ons.' },
        { icon: 'shield', title: 'Betrouwbare uitvoerders', text: 'Wij werken alleen met bedrijven die wij zelf hebben gecontroleerd en die afspraken nakomen.' },
        { icon: 'clock', title: 'Snel geregeld', text: 'Offerte binnen 24 uur op werkdagen en korte lijnen bij vragen of wijzigingen.' },
        { icon: 'repeat', title: 'Vast contract mogelijk', text: 'Wekelijks, maandelijks of per kwartaal: één vaste afspraak, één factuur.' }
      ],
      forH: 'Voor wie?',
      forP: 'Wij werken voor zakelijke klanten en particulieren in regio Utrecht.',
      who: ['Vastgoedbeheerders', 'Makelaars', 'Verhuurders', 'VvE’s', 'Kantoren en bedrijven', 'Winkels en praktijken', 'Particulieren'],
      ctaH: 'Benieuwd wat het kost?', ctaP: 'Vraag vrijblijvend een offerte aan. U ontvangt binnen 24 uur een reactie.',
      faqH: 'Veelgestelde vragen',
      faq: [
        ['Is een offerte gratis?', 'Ja. Een offerte aanvragen is gratis en vrijblijvend.'],
        ['Wie voert het werk uit?', 'Het werk wordt uitgevoerd door zelfstandige schoonmaak- en onderhoudsbedrijven waarmee wij samenwerken. Werklinks is uw aanspreekpunt en controleert de uitvoering.'],
        ['In welke regio werken jullie?', 'Wij starten in Utrecht en omgeving, waaronder Nieuwegein, Houten, Zeist, De Bilt en IJsselstein. Twijfelt u? Neem gerust contact op.'],
        ['Kan ik een vast contract afsluiten?', 'Ja. Voor terugkerend werk zoals kantoorschoonmaak of trappenhuizen maken wij een vaste afspraak met een vaste prijs per bezoek of per maand.']
      ]
    },
    servicesPage: { title: 'Diensten | Werklinks', desc: 'Kantoorschoonmaak, VvE-schoonmaak, opleverschoonmaak, glasbewassing, klein onderhoud en mutatieonderhoud in regio Utrecht.', h1: 'Onze diensten', lead: 'Eén aanspreekpunt voor schoonmaak en onderhoud van uw pand of woning. Staat uw klus er niet bij? Vraag het gerust.', more: 'Iets anders nodig?', moreP: 'Wij breiden ons aanbod steeds uit. Beschrijf uw klus in het offerteformulier, dan kijken wij wat mogelijk is.' },
    aboutPage: {
      title: 'Over ons | Werklinks', desc: 'Werklinks verbindt klanten in regio Utrecht met betrouwbare schoonmaak- en onderhoudsbedrijven.',
      h1: 'Over Werklinks', lead: 'Wij verbinden klanten met betrouwbare vakbedrijven en zorgen dat het werk goed wordt gedaan.',
      body: [
        ['Wat wij doen', 'Een goede schoonmaker of klusbedrijf vinden kost tijd. Offertes vergelijken, afspraken maken, controleren of het werk klaar is: dat nemen wij van u over. Werklinks werkt samen met zelfstandige schoonmaak- en onderhoudsbedrijven uit de regio Utrecht. Wij maken de offerte, plannen het werk in en blijven uw aanspreekpunt totdat de klus naar tevredenheid is afgerond.'],
        ['Hoe wij uitvoerders selecteren', 'Wij werken alleen met bedrijven die staan ingeschreven bij de KvK, aantoonbare ervaring hebben en afspraken nakomen. Na elke klus vragen wij om feedback. Bedrijven die niet aan onze kwaliteitseisen voldoen, schakelen wij niet meer in.'],
        ['Werkt u zelf in schoonmaak of onderhoud?', 'Wij zijn altijd op zoek naar betrouwbare partners in de regio Utrecht. Wij brengen u opdrachten; u doet waar u goed in bent. <a href="/partner-worden/">Meld u hier aan als partner</a>.']
      ]
    },
    contactPage: { title: 'Contact | Werklinks', desc: 'Neem contact op met Werklinks voor schoonmaak en onderhoud in regio Utrecht.', h1: 'Contact', lead: 'Heeft u een vraag of wilt u direct een prijs? Wij reageren op werkdagen binnen 24 uur.', general: 'Algemene vragen', quotes: 'Offertes', partners: 'Samenwerken als vakbedrijf', area: 'Werkgebied', areaText: 'Utrecht, Nieuwegein, Houten, Zeist, De Bilt, IJsselstein en omgeving.', quickH: 'Snel een prijs?', quickP: 'Via het offerteformulier geeft u in één keer alle informatie door die wij nodig hebben.' },
    quotePage: {
      title: 'Offerte aanvragen | Werklinks', desc: 'Vraag gratis en vrijblijvend een offerte aan voor schoonmaak of onderhoud in regio Utrecht.',
      h1: 'Offerte aanvragen', lead: 'Vul het formulier in. U ontvangt binnen 24 uur (werkdagen) een offerte of een reactie met vragen.',
      f: { name: 'Naam', company: 'Bedrijf', optional: '(optioneel)', email: 'E-mailadres', phone: 'Telefoonnummer', type: 'Ik ben een', types: ['Bedrijf / kantoor', 'Vastgoedbeheerder', 'Makelaar', 'Verhuurder', 'VvE', 'Particulier', 'Anders'], service: 'Dienst', serviceOther: 'Anders / weet ik nog niet', frequency: 'Hoe vaak?', freqs: ['Eenmalig', 'Wekelijks', 'Om de week', 'Maandelijks', 'Anders'], place: 'Postcode of plaats', date: 'Gewenste startdatum', message: 'Omschrijving', messagePh: 'Bijvoorbeeld: kantoor van 200 m², 2 toiletten, schoonmaak 2x per week in de avond.', consent: 'Ik ga akkoord met de verwerking van mijn gegevens volgens de <a href="/privacy/">privacyverklaring</a>.', submit: 'Offerte aanvragen', select: 'Maak een keuze' },
      sideH: 'Wat gebeurt er hierna?', side: ['Wij bekijken uw aanvraag dezelfde of de volgende werkdag.', 'Bij twijfel bellen of mailen wij u voor een korte toelichting.', 'U ontvangt een duidelijke offerte. Pas na uw akkoord plannen wij het werk in.'], sideMail: 'Liever mailen? Stuur uw vraag naar'
    },
    thanksPage: { title: 'Bedankt | Werklinks', h1: 'Bedankt voor uw aanvraag', lead: 'Wij hebben uw aanvraag ontvangen en nemen binnen 24 uur (werkdagen) contact met u op.', partnerH1: 'Bedankt voor uw aanmelding', partnerLead: 'Wij nemen binnen 2 werkdagen contact met u op voor een kort kennismakingsgesprek.', contactH1: 'Bedankt voor uw bericht', contactLead: 'Wij reageren binnen 24 uur (werkdagen).', mail: 'U ontvangt ook een bevestiging per e-mail. Niets ontvangen? Kijk even in uw spam-map.', ref: 'Uw referentienummer:', back: 'Terug naar home' },
    contactForm: { h: 'Stuur ons een bericht', name: 'Naam', email: 'E-mailadres', phone: 'Telefoonnummer', subject: 'Onderwerp', message: 'Bericht', optional: '(optioneel)', consent: 'Ik ga akkoord met de verwerking van mijn gegevens volgens de <a href="/privacy/">privacyverklaring</a>.', submit: 'Verstuur bericht', or: 'Liever direct mailen?' },
    partnerPage: {
      title: 'Partner worden | Werklinks', desc: 'Schoonmaak-, onderhouds- of hoveniersbedrijf in regio Utrecht? Meld u aan als partner van Werklinks en ontvang extra opdrachten.',
      h1: 'Word partner van Werklinks', lead: 'Bent u een schoonmaak-, glazenwassers-, onderhouds- of hoveniersbedrijf in de regio Utrecht? Wij brengen u extra opdrachten. U doet waar u goed in bent.',
      whyH: 'Wat u krijgt',
      why: [
        { icon: 'repeat', title: 'Extra opdrachten', text: 'Wij doen de verkoop, offertes en klantcontact. U ontvangt opdrachten met een duidelijke werkomschrijving.' },
        { icon: 'clock', title: 'Flexibel plannen', text: 'U geeft aan wanneer u beschikbaar bent. Wij plannen de opdrachten daaromheen.' },
        { icon: 'shield', title: 'Vaste afspraken', text: 'Prijs per klus vooraf afgesproken. U kiest zelf welke opdrachten u aanneemt.' },
        { icon: 'one', title: 'Geen kosten', text: 'Aanmelden en partner zijn is gratis. Geen abonnement, geen leadkosten.' }
      ],
      reqH: 'Wat wij vragen', req: ['Inschrijving bij de KvK', 'Een bedrijfsaansprakelijkheidsverzekering (AVB)', 'Vakkundig, op tijd en netjes werken', 'Correcte betaling van uw medewerkers volgens de cao'],
      formH: 'Aanmelden als partner',
      f: { company: 'Bedrijfsnaam', contact_name: 'Contactpersoon', email: 'E-mailadres', phone: 'Telefoonnummer', kvk: 'KvK-nummer (8 cijfers)', services: 'Welke diensten levert u?', servicesPh: 'Bijv. kantoorschoonmaak, glasbewassing, klein onderhoud', area: 'Werkgebied', areaPh: 'Bijv. Utrecht, Nieuwegein, Houten', team_size: 'Aantal medewerkers', website_url: 'Website', message: 'Toelichting', messagePh: 'Ervaring, certificaten (VCA, Keurmerk Schoon), beschikbaarheid, tarieven...', optional: '(optioneel)', consent: 'Ik ga akkoord met de verwerking van mijn gegevens volgens de <a href="/privacy/">privacyverklaring</a>.', submit: 'Aanmelden' },
      side: 'Na uw aanmelding bellen wij u binnen 2 werkdagen voor een kennismaking. Daarna ontvangt u de samenwerkingsovereenkomst.'
    },
    privacyPage: {
      title: 'Privacyverklaring | Werklinks', desc: 'Hoe Werklinks omgaat met uw persoonsgegevens.', h1: 'Privacyverklaring', updated: 'Laatst bijgewerkt: 29 november 2026',
      body: [
        ['Wie zijn wij', 'Werklinks (werklinks.nl) is een handelsnaam van Skill Wave, ingeschreven bij de KvK onder nummer 97054763. Werklinks bemiddelt in schoonmaak- en onderhoudsdiensten. Voor vragen over privacy kunt u mailen naar <a href="mailto:info@werklinks.nl">info@werklinks.nl</a>.'],
        ['Welke gegevens wij verwerken', 'Als u een offerte aanvraagt, contact opneemt of zich aanmeldt als partner, verwerken wij de gegevens die u invult, waaronder bij partners ook bedrijfsnaam en KvK-nummer. Bij klanten gaat het om: naam, bedrijfsnaam, e-mailadres, telefoonnummer, adres of postcode en de omschrijving van uw klus.'],
        ['Waarvoor wij uw gegevens gebruiken', '<ul><li>Om een offerte op te stellen en contact met u op te nemen;</li><li>Om de opdracht in te plannen en uit te voeren;</li><li>Om de benodigde gegevens te delen met het vakbedrijf dat uw opdracht uitvoert;</li><li>Om te voldoen aan wettelijke verplichtingen, zoals de fiscale bewaarplicht.</li></ul>'],
        ['Grondslag', 'Wij verwerken uw gegevens op basis van uw toestemming en omdat dit nodig is om een offerte of overeenkomst met u uit te voeren.'],
        ['Delen met derden', 'Wij delen uw gegevens alleen met het vakbedrijf dat uw opdracht uitvoert en met dienstverleners die wij nodig hebben voor onze website en e-mail (zoals hosting). Wij verkopen uw gegevens nooit.'],
        ['Bewaartermijn', 'Offerteaanvragen die niet tot een opdracht leiden, verwijderen wij uiterlijk 12 maanden na de aanvraag. Gegevens van opdrachten bewaren wij zo lang als wettelijk verplicht is (maximaal 7 jaar voor de administratie).'],
        ['Uw rechten', 'U heeft het recht om uw gegevens in te zien, te laten corrigeren of te laten verwijderen, en om bezwaar te maken tegen de verwerking. Stuur hiervoor een e-mail naar <a href="mailto:info@werklinks.nl">info@werklinks.nl</a>. U kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.'],
        ['Cookies', 'Deze website gebruikt geen tracking- of marketingcookies.']
      ]
    }
  },

  en: {
    code: 'en', prefix: '/en', other: 'nl', otherLabel: 'NL', otherName: 'Nederlands',
    paths: { home: '/en/', services: '/en/services/', quote: '/en/quote/', about: '/en/about/', contact: '/en/contact/', privacy: '/en/privacy/', thanks: '/en/thank-you/', partner: '/en/become-a-partner/' },
    nav: { home: 'Home', services: 'Services', about: 'About', contact: 'Contact', quote: 'Request a quote', partner: 'For providers' },
    tagline: 'Cleaning and property maintenance in the Utrecht region, arranged through one point of contact.',
    footer: { services: 'Services', company: 'Werklinks', contact: 'Contact', area: 'Service area: Utrecht, Nieuwegein, Houten, Zeist, De Bilt, IJsselstein and surroundings.', rights: 'All rights reserved.', legal: 'Werklinks is a trade name of Skill Wave · Chamber of Commerce (KvK) 97054763' },
    services: [
      { icon: 'clean', title: 'Office and commercial cleaning', text: 'Regular cleaning of offices, practices and business premises. Weekly, every two weeks or on your own schedule.', bullets: ['Workspaces, restrooms and kitchens', 'Floor care', 'A regular cleaner where possible'] },
      { icon: 'swap', title: 'Stairwell and HOA cleaning', text: 'Clean entrances, stairwells and shared spaces for owners’ associations (VvE) and property managers.', bullets: ['Fixed cleaning schedule', 'Entrance glass and lift doors', 'Report after every visit'] },
      { icon: 'key', title: 'Move-out and end-of-tenancy cleaning', text: 'A thorough clean when moving, handing over a property or between two tenants.', bullets: ['Kitchen, bathroom and toilets', 'Inside windows and frames', 'Ready for the next tenant'] },
      { icon: 'window', title: 'Window cleaning', text: 'Window cleaning for offices, shops, homes and residential complexes, one-off or by subscription.', bullets: ['Inside and outside', 'High windows too', 'Subscription available'] },
      { icon: 'tool', title: 'Minor maintenance and repairs', text: 'Small jobs and repairs for landlords and businesses, without having to find tradespeople yourself.', bullets: ['Locks, hinges and fittings', 'Small repairs and assembly', 'Scheduled quickly'] },
      { icon: 'leaf', title: 'Turnover and garden maintenance', text: 'Get a property ready to rent again quickly, and keep gardens and outdoor areas tidy.', bullets: ['Turnover maintenance between tenants', 'Garden and green maintenance', 'Combine with cleaning'] }
    ],
    home: {
      title: 'Werklinks | Cleaning and maintenance in the Utrecht region',
      desc: 'Werklinks arranges cleaning and property maintenance in the Utrecht region through reliable, vetted local companies. One point of contact and a quote within 24 hours.',
      eyebrow: 'Utrecht region',
      h1: 'Cleaning and maintenance, arranged without hassle',
      lead: 'Werklinks connects you with reliable local cleaning and maintenance companies. We handle the quote, the scheduling and the quality check. You have one point of contact.',
      ctaPrimary: 'Get a free quote', ctaSecondary: 'View services',
      checks: ['Quote within 24 hours (working days)', 'Vetted local companies', 'We check that the work was done properly'],
      cardTitle: 'How it works',
      steps: [['Tell us', 'Describe what you need in the form.'], ['Get a quote', 'A clear price within 24 hours.'], ['We arrange it', 'We schedule the work and follow up.']],
      servicesH: 'Our services', servicesP: 'From weekly office cleaning to getting a property ready for the next tenant.',
      whyH: 'Why Werklinks?',
      why: [
        { icon: 'one', title: 'One point of contact', text: 'No separate arrangements with different companies. You handle everything through us.' },
        { icon: 'shield', title: 'Reliable providers', text: 'We only work with companies we have checked ourselves and that keep their promises.' },
        { icon: 'clock', title: 'Arranged quickly', text: 'Quotes within 24 hours on working days, and short lines for questions or changes.' },
        { icon: 'repeat', title: 'Fixed contracts available', text: 'Weekly, monthly or quarterly: one fixed arrangement, one invoice.' }
      ],
      forH: 'Who we work for',
      forP: 'We work for business and private customers in the Utrecht region.',
      who: ['Property managers', 'Real estate agents', 'Landlords', 'Owners’ associations', 'Offices and businesses', 'Shops and practices', 'Homeowners'],
      ctaH: 'Curious about the price?', ctaP: 'Request a free, no-obligation quote. You will hear from us within 24 hours.',
      faqH: 'Frequently asked questions',
      faq: [
        ['Is a quote free?', 'Yes. Requesting a quote is free and without obligation.'],
        ['Who does the work?', 'The work is carried out by independent cleaning and maintenance companies we partner with. Werklinks is your point of contact and checks the result.'],
        ['Which area do you cover?', 'We are starting in Utrecht and surroundings, including Nieuwegein, Houten, Zeist, De Bilt and IJsselstein. Not sure? Just get in touch.'],
        ['Can I sign a fixed contract?', 'Yes. For recurring work such as office or stairwell cleaning we agree a fixed price per visit or per month.']
      ]
    },
    servicesPage: { title: 'Services | Werklinks', desc: 'Office cleaning, stairwell cleaning, move-out cleaning, window cleaning, minor maintenance and turnover maintenance in the Utrecht region.', h1: 'Our services', lead: 'One point of contact for cleaning and maintenance of your property. Don’t see your job? Just ask.', more: 'Need something else?', moreP: 'We keep expanding our services. Describe your job in the quote form and we will see what is possible.' },
    aboutPage: {
      title: 'About | Werklinks', desc: 'Werklinks connects customers in the Utrecht region with reliable cleaning and maintenance companies.',
      h1: 'About Werklinks', lead: 'We connect customers with reliable companies and make sure the job is done right.',
      body: [
        ['What we do', 'Finding a good cleaner or handyman takes time. Comparing quotes, making arrangements, checking the work is finished: we take that off your hands. Werklinks partners with independent cleaning and maintenance companies in the Utrecht region. We prepare the quote, schedule the work and remain your point of contact until the job is completed to your satisfaction.'],
        ['How we select providers', 'We only work with companies registered with the Dutch Chamber of Commerce (KvK) that have proven experience and keep their promises. After every job we ask for feedback. Companies that do not meet our quality standards no longer receive work from us.'],
        ['Do you work in cleaning or maintenance?', 'We are always looking for reliable partners in the Utrecht region. We bring you jobs; you do what you do best. <a href="/en/become-a-partner/">Register as a partner here</a>.']
      ]
    },
    contactPage: { title: 'Contact | Werklinks', desc: 'Contact Werklinks for cleaning and maintenance in the Utrecht region.', h1: 'Contact', lead: 'Have a question or want a price right away? We reply within 24 hours on working days.', general: 'General questions', quotes: 'Quotes', partners: 'Partner with us as a provider', area: 'Service area', areaText: 'Utrecht, Nieuwegein, Houten, Zeist, De Bilt, IJsselstein and surroundings.', quickH: 'Need a price fast?', quickP: 'The quote form collects everything we need in one go.' },
    quotePage: {
      title: 'Request a quote | Werklinks', desc: 'Request a free, no-obligation quote for cleaning or maintenance in the Utrecht region.',
      h1: 'Request a quote', lead: 'Fill in the form. You will receive a quote, or a reply with questions, within 24 hours (working days).',
      f: { name: 'Name', company: 'Company', optional: '(optional)', email: 'Email address', phone: 'Phone number', type: 'I am a', types: ['Business / office', 'Property manager', 'Real estate agent', 'Landlord', 'Owners’ association (VvE)', 'Private customer', 'Other'], service: 'Service', serviceOther: 'Other / not sure yet', frequency: 'How often?', freqs: ['One-off', 'Weekly', 'Every two weeks', 'Monthly', 'Other'], place: 'Postcode or town', date: 'Preferred start date', message: 'Description', messagePh: 'For example: 200 m² office, 2 toilets, cleaning twice a week in the evening.', consent: 'I agree to the processing of my data in line with the <a href="/en/privacy/">privacy statement</a>.', submit: 'Request a quote', select: 'Choose an option' },
      sideH: 'What happens next?', side: ['We review your request the same or next working day.', 'If anything is unclear, we call or email you briefly.', 'You receive a clear quote. We only schedule the work after you agree.'], sideMail: 'Prefer email? Send your request to'
    },
    thanksPage: { title: 'Thank you | Werklinks', h1: 'Thank you for your request', lead: 'We have received your request and will contact you within 24 hours (working days).', partnerH1: 'Thank you for registering', partnerLead: 'We will contact you within 2 working days for a short introduction call.', contactH1: 'Thank you for your message', contactLead: 'We will get back to you within 24 hours (working days).', mail: 'You will also receive a confirmation by email. Nothing there? Please check your spam folder.', ref: 'Your reference number:', back: 'Back to home' },
    contactForm: { h: 'Send us a message', name: 'Name', email: 'Email address', phone: 'Phone number', subject: 'Subject', message: 'Message', optional: '(optional)', consent: 'I agree to the processing of my data in line with the <a href="/en/privacy/">privacy statement</a>.', submit: 'Send message', or: 'Prefer to email directly?' },
    partnerPage: {
      title: 'Become a partner | Werklinks', desc: 'Cleaning, maintenance or gardening company in the Utrecht region? Register as a Werklinks partner and receive extra jobs.',
      h1: 'Become a Werklinks partner', lead: 'Are you a cleaning, window cleaning, maintenance or gardening company in the Utrecht region? We bring you extra jobs. You do what you do best.',
      whyH: 'What you get',
      why: [
        { icon: 'repeat', title: 'Extra jobs', text: 'We handle sales, quotes and customer contact. You receive jobs with a clear work description.' },
        { icon: 'clock', title: 'Flexible scheduling', text: 'You tell us when you are available. We plan the jobs around that.' },
        { icon: 'shield', title: 'Clear agreements', text: 'Price per job agreed in advance. You choose which jobs you accept.' },
        { icon: 'one', title: 'No costs', text: 'Registering and being a partner is free. No subscription, no lead fees.' }
      ],
      reqH: 'What we ask', req: ['Registration with the Chamber of Commerce (KvK)', 'Business liability insurance', 'Skilled, punctual and tidy work', 'Correct pay for your staff in line with the collective agreement'],
      formH: 'Register as a partner',
      f: { company: 'Company name', contact_name: 'Contact person', email: 'Email address', phone: 'Phone number', kvk: 'KvK number (8 digits)', services: 'Which services do you provide?', servicesPh: 'E.g. office cleaning, window cleaning, minor maintenance', area: 'Service area', areaPh: 'E.g. Utrecht, Nieuwegein, Houten', team_size: 'Number of staff', website_url: 'Website', message: 'Additional information', messagePh: 'Experience, certificates (VCA, Keurmerk Schoon), availability, rates...', optional: '(optional)', consent: 'I agree to the processing of my data in line with the <a href="/en/privacy/">privacy statement</a>.', submit: 'Register' },
      side: 'After registering, we will call you within 2 working days for an introduction. Then you will receive the partner agreement.'
    },
    privacyPage: {
      title: 'Privacy statement | Werklinks', desc: 'How Werklinks handles your personal data.', h1: 'Privacy statement', updated: 'Last updated: 29 November 2026',
      body: [
        ['Who we are', 'Werklinks (werklinks.nl) is a trade name of Skill Wave, registered with the Dutch Chamber of Commerce (KvK) under number 97054763. Werklinks arranges cleaning and maintenance services. For privacy questions, email <a href="mailto:info@werklinks.nl">info@werklinks.nl</a>.'],
        ['Data we process', 'When you request a quote, contact us or register as a partner, we process the data you enter, including company name and KvK number for partners. For customers this means: name, company name, email address, phone number, address or postcode, and the description of your job.'],
        ['Why we use your data', '<ul><li>To prepare a quote and contact you;</li><li>To schedule and carry out the job;</li><li>To share the necessary details with the company that carries out your job;</li><li>To meet legal obligations, such as tax record-keeping.</li></ul>'],
        ['Legal basis', 'We process your data based on your consent and because it is necessary to prepare a quote or perform an agreement with you.'],
        ['Sharing with third parties', 'We only share your data with the company that carries out your job and with service providers we need for our website and email (such as hosting). We never sell your data.'],
        ['Retention', 'Quote requests that do not lead to a job are deleted no later than 12 months after the request. Job records are kept as long as the law requires (up to 7 years for accounting).'],
        ['Your rights', 'You have the right to access, correct or delete your data, and to object to its processing. Email <a href="mailto:info@werklinks.nl">info@werklinks.nl</a>. You can also file a complaint with the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).'],
        ['Cookies', 'This website does not use tracking or marketing cookies.']
      ]
    }
  }
};

// page key -> equivalent paths, for hreflang + language switch
const PAGE_KEYS = ['home', 'services', 'quote', 'about', 'contact', 'privacy', 'thanks', 'partner'];

// ---------- layout ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function layout(t, key, { title, desc, body, noindex = false, jsonld = '' }) {
  const o = L[t.other];
  const nav = ['home', 'services', 'partner', 'about', 'contact'].map(k =>
    `<li><a href="${t.paths[k]}"${k === key ? ' aria-current="page"' : ''}>${t.nav[k]}</a></li>`).join('');
  const foot = t.services.map(s => `<li><a href="${t.paths.services}">${s.title}</a></li>`).join('');
  return `<!doctype html>
<html lang="${t.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${SITE}${t.paths[key]}">
<link rel="alternate" hreflang="${t.code}" href="${SITE}${t.paths[key]}">
<link rel="alternate" hreflang="${o.code}" href="${SITE}${o.paths[key]}">
<link rel="alternate" hreflang="x-default" href="${SITE}${L.nl.paths[key]}">
<meta property="og:title" content="${esc(title)}">
${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${t.paths[key]}">
<meta property="og:locale" content="${t.code === 'nl' ? 'nl_NL' : 'en_GB'}">
<meta name="theme-color" content="#0f6b57">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css">
${jsonld}
</head>
<body>
<a class="skip" href="#main">${t.code === 'nl' ? 'Naar inhoud' : 'Skip to content'}</a>
<header class="site-header">
  <div class="wrap nav">
    <a class="logo" href="${t.paths.home}" aria-label="Werklinks home">${logo}<span>werk<b>links</b></span></a>
    <button class="nav-toggle" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <ul class="menu">
      ${nav}
      <li><a class="lang" href="${o.paths[key]}" hreflang="${o.code}" lang="${o.code}" title="${o.otherName === 'English' ? 'Nederlands' : 'English'}">${t.otherLabel}</a></li>
      <li><a class="btn small" href="${t.paths.quote}">${t.nav.quote}</a></li>
    </ul>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="logo" href="${t.paths.home}">${logo}<span>werk<b>links</b></span></a>
        <p style="margin-top:14px">${t.tagline}</p>
        <p style="font-size:.88rem;opacity:.8">${t.footer.area}</p>
      </div>
      <div><h4>${t.footer.services}</h4><ul>${foot}</ul></div>
      <div><h4>${t.footer.company}</h4><ul>
        <li><a href="${t.paths.about}">${t.nav.about}</a></li>
        <li><a href="${t.paths.quote}">${t.nav.quote}</a></li>
        <li><a href="${t.paths.partner}">${t.nav.partner}</a></li>
        <li><a href="${t.paths.contact}">${t.nav.contact}</a></li>
        <li><a href="${t.paths.privacy}">${t.privacyPage.h1}</a></li>
      </ul></div>
      <div><h4>${t.footer.contact}</h4><ul>
        <li><a href="mailto:info@werklinks.nl">info@werklinks.nl</a></li>
        <li><a href="mailto:offerte@werklinks.nl">offerte@werklinks.nl</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom"><span>© ${YEAR} Werklinks. ${t.footer.rights} ${t.footer.legal}</span><span><a href="${o.paths[key]}" hreflang="${o.code}">${t.otherName === 'English' ? 'English' : 'Nederlands'}</a></span></div>
  </div>
</footer>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

const ctaBand = (t) => `<section><div class="wrap"><div class="cta-band"><div><h2>${t.home.ctaH}</h2><p>${t.home.ctaP}</p></div><a class="btn" href="${t.paths.quote}">${t.home.ctaPrimary}</a></div></div></section>`;

const serviceCards = (t, withBullets) => t.services.map(s => `<article class="card"><div class="icon">${icons[s.icon]}</div><h3>${s.title}</h3><p>${s.text}</p>${withBullets ? `<ul>${s.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}</article>`).join('');

const pageHead = (h1, lead) => `<div class="page-head"><div class="wrap"><h1>${h1}</h1>${lead ? `<p>${lead}</p>` : ''}</div></div>`;

// ---------- pages ----------
const pages = {
  home(t) {
    const h = t.home;
    const jsonld = `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'Werklinks', url: SITE + t.paths.home,
      email: 'info@werklinks.nl', legalName: 'Skill Wave', identifier: { '@type': 'PropertyValue', propertyID: 'KvK', value: '97054763' }, description: h.desc,
      areaServed: ['Utrecht', 'Nieuwegein', 'Houten', 'Zeist', 'De Bilt', 'IJsselstein'].map(n => ({ '@type': 'City', name: n }))
    })}</script>`;
    const body = `
<section class="hero"><div class="wrap hero-grid">
  <div>
    <span class="eyebrow">${h.eyebrow}</span>
    <h1>${h.h1}</h1>
    <p class="lead">${h.lead}</p>
    <div class="hero-actions"><a class="btn" href="${t.paths.quote}">${h.ctaPrimary}</a><a class="btn ghost" href="${t.paths.services}">${h.ctaSecondary}</a></div>
    <ul class="checks">${h.checks.map(c => `<li>${c}</li>`).join('')}</ul>
  </div>
  <aside class="hero-card"><h3>${h.cardTitle}</h3><ol class="steps-mini">${h.steps.map((s, i) => `<li><span class="num">${i + 1}</span><div><strong>${s[0]}</strong><span>${s[1]}</span></div></li>`).join('')}</ol>
    <a class="btn" style="width:100%;margin-top:22px" href="${t.paths.quote}">${h.ctaPrimary}</a></aside>
</div></section>
<section><div class="wrap">
  <div class="section-head"><h2>${h.servicesH}</h2><p>${h.servicesP}</p></div>
  <div class="grid g3">${serviceCards(t, false)}</div>
</div></section>
<section class="section-soft"><div class="wrap">
  <div class="section-head"><h2>${h.whyH}</h2></div>
  <div class="grid g2">${h.why.map(w => `<article class="card"><div class="icon">${icons[w.icon]}</div><h3>${w.title}</h3><p>${w.text}</p></article>`).join('')}</div>
</div></section>
<section><div class="wrap">
  <div class="section-head"><h2>${h.forH}</h2><p>${h.forP}</p></div>
  <div class="tags">${h.who.map(w => `<span class="tag">${w}</span>`).join('')}</div>
</div></section>
<section class="section-soft"><div class="wrap faq">
  <div class="section-head"><h2>${h.faqH}</h2></div>
  ${h.faq.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}
</div></section>
${ctaBand(t)}`;
    return layout(t, 'home', { title: h.title, desc: h.desc, body, jsonld });
  },

  services(t) {
    const p = t.servicesPage;
    const body = `${pageHead(p.h1, p.lead)}
<section><div class="wrap"><div class="grid g3">${serviceCards(t, true)}</div>
<div class="card" style="margin-top:28px"><h3>${p.more}</h3><p>${p.moreP}</p></div></div></section>
${ctaBand(t)}`;
    return layout(t, 'services', { title: p.title, desc: p.desc, body });
  },

  about(t) {
    const p = t.aboutPage;
    const body = `${pageHead(p.h1, p.lead)}
<section><div class="wrap prose">${p.body.map(b => `<h2>${b[0]}</h2><p>${b[1]}</p>`).join('')}</div></section>
${ctaBand(t)}`;
    return layout(t, 'about', { title: p.title, desc: p.desc, body });
  },

  contact(t) {
    const p = t.contactPage, f = t.contactForm;
    const body = `${pageHead(p.h1, p.lead)}
<section><div class="wrap form-wrap">
<form class="quote wl-form" novalidate data-endpoint="/api/contact" data-thanks="${t.paths.thanks}?type=contact">
  <h2 style="font-size:1.4rem;margin:0">${f.h}</h2>
  <div class="row">
    <div><label for="c_name">${f.name}</label><input id="c_name" name="name" autocomplete="name" required maxlength="120"></div>
    <div><label for="c_email">${f.email}</label><input id="c_email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
  </div>
  <div class="row">
    <div><label for="c_phone">${f.phone} <span class="opt">${f.optional}</span></label><input id="c_phone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div>
    <div><label for="c_subject">${f.subject} <span class="opt">${f.optional}</span></label><input id="c_subject" name="subject" maxlength="160"></div>
  </div>
  <div><label for="c_message">${f.message}</label><textarea id="c_message" name="message" required maxlength="4000"></textarea></div>
  <div class="hp" aria-hidden="true"><label for="c_website">Website</label><input id="c_website" name="website" tabindex="-1" autocomplete="off"></div>
  <label class="consent"><input type="checkbox" name="consent" required> <span>${f.consent}</span></label>
  <div class="form-msg" role="alert"></div>
  <div><button class="btn" type="submit" data-label="${esc(f.submit)}">${f.submit}</button></div>
</form>
<aside class="side" style="display:grid;gap:16px">
  <article class="card"><h3>${p.quickH}</h3><p>${p.quickP}</p><p style="margin-top:12px"><a class="btn small" href="${t.paths.quote}">${t.nav.quote}</a></p></article>
  <article class="card"><h3>${p.partners}</h3><p><a href="${t.paths.partner}">${t.nav.partner} &rarr;</a></p></article>
  <article class="card"><h3>${f.or}</h3><p><a href="mailto:info@werklinks.nl">info@werklinks.nl</a><br><a href="mailto:offerte@werklinks.nl">offerte@werklinks.nl</a></p></article>
  <article class="card"><h3>${p.area}</h3><p>${p.areaText}</p></article>
</aside>
</div></section>`;
    return layout(t, 'contact', { title: p.title, desc: p.desc, body });
  },

  partner(t) {
    const p = t.partnerPage, f = p.f;
    const body = `${pageHead(p.h1, p.lead)}
<section><div class="wrap">
  <div class="section-head"><h2>${p.whyH}</h2></div>
  <div class="grid g2">${p.why.map(w => `<article class="card"><div class="icon">${icons[w.icon]}</div><h3>${w.title}</h3><p>${w.text}</p></article>`).join('')}</div>
</div></section>
<section class="section-soft"><div class="wrap form-wrap">
<form class="quote wl-form" novalidate data-endpoint="/api/partner" data-thanks="${t.paths.thanks}?type=partner">
  <h2 style="font-size:1.4rem;margin:0">${p.formH}</h2>
  <div class="row">
    <div><label for="p_company">${f.company}</label><input id="p_company" name="company" autocomplete="organization" required maxlength="160"></div>
    <div><label for="p_contact">${f.contact_name}</label><input id="p_contact" name="contact_name" autocomplete="name" required maxlength="120"></div>
  </div>
  <div class="row">
    <div><label for="p_email">${f.email}</label><input id="p_email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
    <div><label for="p_phone">${f.phone}</label><input id="p_phone" name="phone" type="tel" autocomplete="tel" required maxlength="40"></div>
  </div>
  <div class="row">
    <div><label for="p_kvk">${f.kvk}</label><input id="p_kvk" name="kvk" inputmode="numeric" required pattern="[0-9 ]{8,10}" maxlength="10"></div>
    <div><label for="p_team">${f.team_size} <span class="opt">${f.optional}</span></label><input id="p_team" name="team_size" maxlength="40"></div>
  </div>
  <div><label for="p_services">${f.services}</label><input id="p_services" name="services" required maxlength="400" placeholder="${esc(f.servicesPh)}"></div>
  <div class="row">
    <div><label for="p_area">${f.area}</label><input id="p_area" name="area" required maxlength="200" placeholder="${esc(f.areaPh)}"></div>
    <div><label for="p_site">${f.website_url} <span class="opt">${f.optional}</span></label><input id="p_site" name="website_url" type="url" maxlength="200" placeholder="https://"></div>
  </div>
  <div><label for="p_message">${f.message} <span class="opt">${f.optional}</span></label><textarea id="p_message" name="message" maxlength="4000" placeholder="${esc(f.messagePh)}"></textarea></div>
  <div class="hp" aria-hidden="true"><label for="p_website">Website</label><input id="p_website" name="website" tabindex="-1" autocomplete="off"></div>
  <label class="consent"><input type="checkbox" name="consent" required> <span>${f.consent}</span></label>
  <div class="form-msg" role="alert"></div>
  <div><button class="btn" type="submit" data-label="${esc(f.submit)}">${f.submit}</button></div>
</form>
<aside class="card side"><h3>${p.reqH}</h3><ul class="checks" style="margin-top:8px">${p.req.map(r => `<li>${r}</li>`).join('')}</ul><p style="margin-top:16px;color:var(--ink-2)">${p.side}</p></aside>
</div></section>`;
    return layout(t, 'partner', { title: p.title, desc: p.desc, body });
  },

  quote(t) {
    const p = t.quotePage, f = p.f;
    const opts = (arr) => `<option value="" disabled selected>${f.select}</option>` + arr.map(v => `<option>${esc(v)}</option>`).join('');
    const body = `${pageHead(p.h1, p.lead)}
<section><div class="wrap form-wrap">
<form class="quote wl-form" novalidate data-endpoint="/api/quote" data-thanks="${t.paths.thanks}">
  <div class="row">
    <div><label for="name">${f.name}</label><input id="name" name="name" autocomplete="name" required maxlength="120"></div>
    <div><label for="company">${f.company} <span class="opt">${f.optional}</span></label><input id="company" name="company" autocomplete="organization" maxlength="160"></div>
  </div>
  <div class="row">
    <div><label for="email">${f.email}</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
    <div><label for="phone">${f.phone}</label><input id="phone" name="phone" type="tel" autocomplete="tel" required maxlength="40"></div>
  </div>
  <div class="row">
    <div><label for="customer_type">${f.type}</label><select id="customer_type" name="customer_type" required>${opts(f.types)}</select></div>
    <div><label for="service">${f.service}</label><select id="service" name="service" required>${opts([...t.services.map(s => s.title), f.serviceOther])}</select></div>
  </div>
  <div class="row">
    <div><label for="frequency">${f.frequency}</label><select id="frequency" name="frequency" required>${opts(f.freqs)}</select></div>
    <div><label for="location">${f.place}</label><input id="location" name="location" autocomplete="postal-code" required maxlength="120"></div>
  </div>
  <div class="row">
    <div><label for="start_date">${f.date} <span class="opt">${f.optional}</span></label><input id="start_date" name="start_date" type="date"></div>
    <div></div>
  </div>
  <div><label for="message">${f.message}</label><textarea id="message" name="message" required maxlength="4000" placeholder="${esc(f.messagePh)}"></textarea></div>
  <div class="hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
  <label class="consent"><input type="checkbox" name="consent" required> <span>${f.consent}</span></label>
  <div class="form-msg" role="alert"></div>
  <div><button class="btn" type="submit" data-label="${esc(f.submit)}">${f.submit}</button></div>
</form>
<aside class="card side"><h3>${p.sideH}</h3><ol style="padding-left:18px;color:var(--ink-2)">${p.side.map(s => `<li style="margin-bottom:8px">${s}</li>`).join('')}</ol>
<p style="margin-top:14px">${p.sideMail} <a href="mailto:offerte@werklinks.nl">offerte@werklinks.nl</a></p></aside>
</div></section>`;
    return layout(t, 'quote', { title: p.title, desc: p.desc, body });
  },

  thanks(t) {
    const p = t.thanksPage;
    const data = JSON.stringify({ partner: [p.partnerH1, p.partnerLead], contact: [p.contactH1, p.contactLead] }).replace(/</g, '\\u003c');
    const body = `<section class="hero"><div class="wrap" style="max-width:680px;text-align:center">
<h1 id="th-h">${p.h1}</h1><p class="lead" id="th-p" style="margin:0 auto">${p.lead}</p>
<p style="margin-top:14px;color:var(--muted)">${p.mail}</p>
<p id="refline" style="margin-top:18px;display:none">${p.ref} <strong id="ref"></strong></p>
<p style="margin-top:28px"><a class="btn" href="${t.paths.home}">${p.back}</a></p>
<script>(function(){var q=new URLSearchParams(location.search),d=${data},v=d[q.get('type')];if(v){document.getElementById('th-h').textContent=v[0];document.getElementById('th-p').textContent=v[1];}var r=q.get('ref');if(r&&/^[A-Z0-9-]{4,20}$/.test(r)){document.getElementById('ref').textContent=r;document.getElementById('refline').style.display='block';}})();</script>
</div></section>`;
    return layout(t, 'thanks', { title: p.title, desc: '', body, noindex: true });
  },

  privacy(t) {
    const p = t.privacyPage;
    const body = `${pageHead(p.h1, p.updated)}
<section><div class="wrap prose">${p.body.map(b => `<h2>${b[0]}</h2>${b[1].startsWith('<ul>') ? b[1] : `<p>${b[1]}</p>`}`).join('')}</div></section>`;
    return layout(t, 'privacy', { title: p.title, desc: p.desc, body });
  }
};

// ---------- build ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync('src/assets', join(OUT, 'assets'), { recursive: true });

const urls = [];
for (const lang of ['nl', 'en']) {
  const t = L[lang];
  for (const key of PAGE_KEYS) {
    const html = pages[key](t);
    const file = join(OUT, t.paths[key], 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    if (key !== 'thanks') urls.push(t.paths[key]);
  }
}

writeFileSync(join(OUT, '404.html'), layout(L.nl, 'home', {
  title: 'Pagina niet gevonden | Werklinks', desc: '', noindex: true,
  body: `<section class="hero"><div class="wrap" style="text-align:center"><h1>Pagina niet gevonden</h1><p class="lead" style="margin:0 auto">Deze pagina bestaat niet (meer). / This page does not exist.</p><p style="margin-top:24px"><a class="btn" href="/">Naar home</a></p></div></section>`
}));
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/assets/*\n  Cache-Control: public, max-age=86400\n`);
console.log(`Built ${urls.length + 2} pages into ${OUT}/`);
