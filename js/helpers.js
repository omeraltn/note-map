import { goToIcon, homeIcon, jobIcon, parkIcon } from "./constants.js";

//status durumunu belirleyen fonksiyon

export const getStatus = (status) => {
  switch (status) {
    case "goto":
      return "ziyaret";
    case "home":
      return "Ev";
    case "park":
      return "Park";
    case "job":
      return "iş";
    default:
      return "Diğer";
  }
};

//status durumuna bağlı olarak icon belirleyen fonksiyon

export const getIcon = (status) => {
   switch (status) {
    case "goto":
      return goToIcon;
    case "home":
      return homeIcon;
    case "park":
      return parkIcon;
    case "job":
      return jobIcon;
    default:
      return goToIcon;
  }
     

};