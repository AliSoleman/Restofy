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
      discount?:number|null,
  }

export interface OrderSnack {
  snack: string;
  id: string;
  img: string;
  rate: number;
  clients: number;
  price: number;
  discount: number;
  count: number;
  PriceItem: number;
  _id: string;
}

export interface Order {
  _id: string;
  user: string;
  snacks: OrderSnack[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface OrdersResponse {
  message: string;
  orders: Order[];
}
  