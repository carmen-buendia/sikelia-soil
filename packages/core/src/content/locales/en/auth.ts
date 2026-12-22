export const auth = {
  quotes: {
    login: {
      author: "SikeliaSoil",
      text: "Your soil, your data. See what is happening beneath your feet.",
    },
    register: {
      author: "SikeliaSoil",
      text: "Measure life in your soil. No cloud, no middlemen.",
    },
  },
  carousel: {
    region: "How SikeliaSoil helps",
    goTo: "Go to slide {n}",
    pause: "Pause carousel",
    play: "Resume carousel",
    slides: [
      {
        art: "portada",
        alt: "Plant inside a diamond",
        text: "Your soil, your data. See what is happening beneath your feet.",
        label: "SikeliaSoil",
      },
      {
        art: "bajo-tierra",
        alt: "Plant above ground and roots with a question mark",
        text: "The most important part of your farm is invisible: it is underground.",
        label: "The problem · 1/3",
      },
      {
        art: "riego-a-ojo",
        alt: "Watering can with drops and a question mark",
        text: "Guessing when to irrigate wastes water and money. Sometimes there is too much, sometimes too little.",
        label: "The problem · 2/3",
      },
      {
        art: "suelo-cansado",
        alt: "Plants growing smaller over cracked soil",
        text: "Tired soil produces less each year, even when you work just as hard.",
        label: "The problem · 3/3",
      },
      {
        art: "sensor",
        alt: "Sensor in the soil transmitting a signal",
        text: "A small sensor in the soil tells you how much water is there. No digging required.",
        label: "The solution · 1/3",
      },
      {
        art: "satelite",
        alt: "Satellite observing a plot",
        text: "A European satellite observes your field from above for free, every few days.",
        label: "The solution · 2/3",
      },
      {
        art: "avisos",
        alt: "Phone showing an irrigation alert",
        text: "The app combines the data and alerts you when something needs attention.",
        label: "The solution · 3/3",
      },
      {
        art: "tus-datos",
        alt: "Home protected by a shield",
        text: "It works without coverage, and your data belongs to you, not a company.",
        label: "Your farm, your data",
      },
    ],
  },
} as const;
