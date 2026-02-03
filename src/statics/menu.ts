import {
  IconDefinition,
  faFacebookF,
  faInstagram,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons'
// import { faPhoneIncoming } from '@fortawesome/pro-light-svg-icons'
// import {
//   faBallotCheck,
//   faBullseyePointer,
//   faHouseMedical,
//   faListCheck,
//   faMonitorWaveform,
//   faPrescriptionBottlePill,
//   faTableCells,
//   faHandsHoldingHeart,
// } from '@fortawesome/pro-regular-svg-icons'

export interface MenuType {
  RightIcon?: IconDefinition
  LeftIcon?: IconDefinition
  label: string
  link: string
}
export const footerMiddleMenu: MenuType[] = [
  {
    label: 'FAQ',
    link: '/faq',
  },
  {
    label: 'Contact us',
    link: '/contact-us',
  },
]

export const footerRightMenu: MenuType[] = [
  {
    label: '855-212-2273 (Toll-free)',
    link: 'tel:+18552122273',
    // LeftIcon: faPhoneIncoming,
  },
]

export const socialLinks = [
  {
    Icon: faFacebookF,
    link: 'https://www.facebook.com/MonogramHealthCommunity?mibextid=LQQJ4d',
  },
  {
    Icon: faInstagram,
    link: 'https://www.instagram.com/monogram.health/',
  },
  {
    Icon: faXTwitter,
    link: 'https://twitter.com/MonogramHealth',
  },
  {
    Icon: faYoutube,
    link: 'https://www.youtube.com/channel/UCvtk3VTVsg9a_CdSjbreYAA',
  },
]
export const sideNavigationNew = (
  showVisitNav: boolean,
  _schedulingPilotUser: boolean = false
) => [
    {
      name: 'Dashboard',
      link: '/new',
      view: 'dashboard',
      // icon: faTableCells,
      visible: true,
    },
    {
      name: 'Care Plan',
      link: '/new/care-plan',
      view: 'care-plan',
      // icon: faListCheck,
      visible: true,
    },
    {
      name: 'Visit Navigator',
      link: '/new/visit-guide',
      view: 'visit-guide',
      // icon: faHouseMedical,
      visible: showVisitNav,
    },
    {
      name: 'Care Goals',
      link: '/new/care-goals',
      view: 'care-goals',
      // icon: faBullseyePointer,
      visible: true,
    },
    {
      name: 'Results and Vitals',
      link: '/new/labs-vitals',
      view: 'labs-vitals',
      // icon: faMonitorWaveform,
      visible: true,
    },
    {
      name: 'Medications',
      // icon: faPrescriptionBottlePill,
      visible: true,
      link: '/new/medication',
      view: 'medication',
      children: [
        {
          name: 'Current List',
          link: '/new/medication',
          view: 'medication',
          visible: true,
        },
        {
          name: 'Timeline',
          link: '/new/medication-timeline',
          view: 'medication-timeline',
          visible: true,
        },
        // {
        //   name: 'Preference List',
        //   link: '/new/medication-preference',
        //   view: 'medication-preference',
        //   visible: true,
        // },
      ],
    },
    {
      name: 'Social Determinants',
      link: '/new/social-determinants',
      view: 'social-determinants',
      // icon: faHandsHoldingHeart,
      visible: true,
    },
  ]

export const sideNavigation = (showVisitNav: boolean) => [
  {
    name: 'Dashboard',
    link: '/force',
    view: 'dashboard',
    // icon: faTableCells,
    visible: true,
  },
  {
    name: 'Care Plan',
    link: '/force',
    view: 'care-plan',
    // icon: faListCheck,
    visible: true,
  },
  {
    name: 'Visit Navigator',
    link: '/force',
    view: 'visit-guide',
    // icon: faHouseMedical,
    visible: showVisitNav,
  },
  {
    name: 'Care Goals',
    link: '/force',
    view: 'care-goals',
    // icon: faBallotCheck,
    visible: true,
  },
  {
    name: 'Results and Vitals',
    link: '/force',
    view: 'labs-vitals',
    // icon: faMonitorWaveform,
    visible: true,
  },
  {
    name: 'Medications',
    // icon: faPrescriptionBottlePill,
    visible: true,
    link: '/force',
    view: 'medication',
    children: [
      {
        name: 'Current List',
        link: '/force',
        view: 'medication',
        visible: true,
      },
      {
        name: 'Timeline',
        link: '/force',
        view: 'medication-timeline',
        visible: true,
      },
      // {
      //   name: 'Preference List',
      //   link: '/force',
      //   view: 'medication-preference',
      //   visible: true,
      // },
    ],
  },
]
