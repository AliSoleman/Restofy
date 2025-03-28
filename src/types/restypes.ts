export interface MenuItem {
    image: string;
    name: string;
    imgAlt: string;
  }

  export interface SpecialOffersType {
      image: string;
      offer:boolean|null,
      price:number|null,
      oldPrice:number|null,
      description:string,
      buttonText:string|null,
      name:string,
      starNum:string,
      dish:string|null,
      client:string,
      link:string|null,
  }
  