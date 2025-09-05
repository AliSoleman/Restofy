"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Pages, PagesRes } from "../../utils/navbar";
import { useSession } from "next-auth/react";
import { FaCartShopping } from "react-icons/fa6";
import Image from "next/image";

export function formatSnackName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const NavBar = () => {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const [resName, setResName] = useState<string | null>(null);
  useEffect(() => {
    const fetchRestaurantName = async () => {
      if (isAuthenticated && session?.user?.role === "Restaurant") {
        setResName(session.restName as string);
        console.log(session.restName);
      }
    };
    fetchRestaurantName();
    console.log(session);
  }, [isAuthenticated, session]);

  // Conditionally select the menu array based on the current pathname
  const navPages =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forget-password" ||
    pathname === "/new-password" ||
    pathname === "/otp" ||
    pathname === "/subscriptions" ||
    pathname === "/profile" ||
    pathname === "/restaurants" ||
    pathname === "/orders"
      ? Pages
      : PagesRes;

  const handleScroll = (id: string, targetPath: string) => {
    if (targetPath === "/subscriptions" || targetPath === "/orders") {
      window.location.href = targetPath;
    } else if (pathname === targetPath) {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.location.href = `${targetPath}#${id}`;
    }
  };

  // 🔹 Get first segment of the path, e.g. "/KFC/cart" => "KFC"
  const dynamicName =
    pathname && pathname !== "/" ? pathname.split("/")[1] : null;
  const brandLabel = dynamicName ? formatSnackName(dynamicName) : null;

  return (
    <div className="bg-transparent">
      <div
        className={`flex justify-between items-center mx-auto  min-w-[80%] h-[76px] ${
          isAuthenticated ? "w-[80%]" : "w-[80%]"
        }`}
      >
        {/* Logo */}
        {pathname === "/" ||
        pathname === "/login" ||
        pathname === "/signup" ||
        pathname === "/forget-password" ||
        pathname === "/new-password" ||
        pathname === "/otp" ||
        pathname === "/profile" ||
        pathname === "/subscriptions" ||
        pathname === "/restaurants" ||
        pathname === "/orders" ? (
          <Link href={`/`} scroll={false}>
            <h1 className="my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown transition-colors duration-500 ease-in-out cursor-pointer">
              Resto
              <span className="text-Fbrown transition-colors duration-500 ease-in-out">
                fy
              </span>
            </h1>
          </Link>
        ) : (
          <Link href={`/${dynamicName}`} scroll={false}>
            <h1 className="my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown capitalize transition-colors duration-500 ease-in-out cursor-pointer">
              {brandLabel ? (
                <>
                  {brandLabel.slice(0, 2)}
                  <span className="text-Fbrown transition-colors duration-300 ease-in-out">
                    {brandLabel.slice(2)}
                  </span>
                </>
              ) : (
                <>
                  De
                  <span className="text-Fwhite transition-colors duration-500 ease-in-out">
                    mo
                  </span>
                </>
              )}
            </h1>
          </Link>
        )}

        {/* Navigation Links */}
        <div className="flex justify-between items-center">
          {navPages.map((Page, i) => {
            return (
              <div
                key={i}
                onClick={() =>
                  handleScroll(
                    Page.link,
                    dynamicName ? `/${dynamicName}` : Page.path
                  )
                }
                className={` ${Page.name === "Home" && "hidden"} ${
                  Page.name === "Orders" && !isAuthenticated && "hidden"
                }
                 relative [&>span]:hover:bg-Forange p-5 [&>span]:hover:w-full [&>span]:w-0 [&>p]:hover:text-Forange cursor-pointer`}
              >
                <p
                  className={`${
                    Page.name === "Home" && "hidden"
                  }  mb-1 font-semibold text-[17.3px] duration-300 whitespace-nowrap`}
                >
                  {Page.name}
                </p>
                <span
                  className={`${
                    Page.name === "Home" && "hidden"
                  }  block mx-auto -mt-1.5 w-0 h-0.5 duration-300`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Side Buttons */}
        {pathname === "/" ||
        pathname === "/login" ||
        pathname === "/signup" ||
        pathname === "/forget-password" ||
        pathname === "/new-password" ||
        pathname === "/otp" ||
        pathname === "/profile" ||
        pathname === "/subscriptions" ||
        pathname === "/restaurants" ||
        pathname === "/orders" ? (
          <div>
            {isAuthenticated &&
            session?.user?.role === "Restaurant" &&
            resName ? (
              <Link href={`/${resName}`} scroll={false}>
              <Button
                variant={"default"}
                className="bg-transparent hover:bg-Fbrown px-[50px] py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-base transition-all duration-500 ease-in-out"
              >
                {/* here chanege the name (put the res name ) */}
                  {formatSnackName(resName)}
              </Button>
              </Link>
            ) : (
              <Link href={`/demo`} scroll={false} target="_blank">
                <Button
                  variant={"outline"}
                  className="bg-transparent hover:bg-Fbrown px-[50px] py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-base transition-all duration-500 ease-in-out"
                >
                  Demo
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div>
            {isAuthenticated &&
              session?.user?.role === "Restaurant" &&
              resName && (
                <Link href={`/${resName}/dashboard`} scroll={false}>
                <Button
                  variant={"default"}
                  className="bg-transparent hover:bg-Fbrown px-[50px] py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-base transition-all duration-500 ease-in-out"
                >
                    Dashboard
                </Button>
                </Link>
              )}
          </div>
        )}
        {isAuthenticated && (
          <div className="flex items-center gap-x-2">
            {pathname === "/" ||
              pathname === "/login" ||
              pathname === "/signup" ||
              pathname === "/forget-password" ||
              pathname === "/new-password" ||
              pathname === "/otp" ||
              pathname === "/profile" ||
              pathname === "/subscriptions" ||
              pathname === "/restaurants" ||
              pathname === "/orders" ||
              pathname === "/orders" ? (
                <></>
              ) : (
                <Link
                  href={`/${dynamicName}/cart`}
                  className="mx-[10px] font-semibold text-Fbrown"
                >
                  <div className="flex justify-center items-center hover:bg-Forange p-3 border hover:border-Fbrown border-transparent rounded-full size-[50px] transition-all duration-500 ease-in-out">
                    <FaCartShopping size={27} />
                  </div>
                </Link>
              )}
            <Link
              href="/profile"
              className="mx-[10px] font-semibold text-Fbrown"
            >
              <div className="hover:bg-Forange p-3 border hover:border-Fbrown border-transparent rounded-full size-[50px] transition-all duration-500 ease-in-out">
                <Image
                  src={"/resources/user.png"}
                  alt="Profile"
                  width={32}
                  height={32}
                  className="min-size-[30px]"
                />
              </div>
            </Link>
          </div>
        )}
        {!isAuthenticated && (
          <Link href={`/login`} scroll={false}>
            <Button
              variant={"default"}
              className="bg-Forange hover:bg-Fbrown px-[50px] py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-white text-base transition-all duration-500 ease-in-out"
            >
              Login
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default NavBar;
