"use client";
import { TheCard } from "@/components";
import { Button } from "@/components/ui/button";
import { ResMenu } from "@/utils/resMenu";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Page = () => {
  const pathname = usePathname();
  const part =pathname.split('/');

  interface Something {
    id: number;
    title: string;
  }
  const item: Something[] = [
    {
      id: 1,
      title: "something",
    },
    {
      id: 1,
      title: "something",
    },
    {
      id: 1,
      title: "something",
    },
    {
      id: 1,
      title: "something",
    },
    {
      id: 1,
      title: "something",
    },
    
    {
      id: 12,
      title: "something",
    },
  ];


  return (
    <div className="mb-8">
      <div className="flex items-center justify-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          🛒 Your Cart
        </h1>
      </div>
      {item.length > 0 && (
        <div className="mx-[10%]">

          {/* <Menu items={MenuTypes} /> */}

          <div className="gap-5 grid grid-cols-3 mt-10">
            {/* Slice ResMenu to limit items to displayCount */}
            {ResMenu.slice(0, item.length).map((SpecialOffer, index) => (
              <motion.div
                initial={{ x: "100px", y: "100px", opacity: 0 }}
                whileInView={{ x: "0px", y: "0px", opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 1, // Time it takes to complete one animation cycle
                  type: "spring",
                }}
                key={index}
                className="p-1 w-[100%]"
              >
                <TheCard items={SpecialOffer} isCartPage={true} />
              </motion.div>
            ))}
          </div>

            <div className="mt-10">
              <Button
                variant="none" 
                className={`bg-Forange text-Fwhite hover:text-Fbrown hover:border-Fbrown hover:scale-105 transition-all  px-[40px] py-[23px] w-[168px] font-semibold text-[18.5px] duration-500 ease-in-out cursor-pointer`}
              >
                <Link  href={`/${part[1]}/checkout`} >
                  CheckOut
                </Link>
              </Button>
            </div>

        </div>
      )}

      {/* ------ if array is EMPTY ---------- */}
      {item.length == 0 && (
        <div className="h-[86vh] flex flex-col items-center justify-center">
          <h3 className="text-lg mb-8 text-FdarkGray">
            You have not added any meal to the cart!
          </h3>
          <Button
            className=" bg-Forange text-white w-[254px] text-lg"
            variant={"none"}
          >
            Browse Meal
          </Button>
        </div>
      )}
    </div>
  );
};

export default Page;
