"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Pages, PagesRes } from "../../utils/navbar";
import { useSession, signOut } from "next-auth/react";
import { FaCartShopping } from "react-icons/fa6";

const NavBar = () => {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const [resName, setResName] = useState<string | null>(null);
  useEffect(() => {
    const fetchRestaurantName = async () => {
      if (isAuthenticated && session?.user?.role === "Restaurant") {
        try {
          console.log(session.user.email)
          const response = await fetch("/api/restaurant/get-restaurant-name", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: session.user.email }),
          });

          if (!response.ok) {
            const errText = await response.text(); // Read the error body
            console.error("❌ Fetch failed with status:", response.status);
            console.error("❌ Error body:", errText);
            return;
          }

          const data = await response.json();
          setResName(data.name);
        } catch (error) {
          console.error("❌ Network error while fetching restaurant name:", error);
        }
      }
    };
    fetchRestaurantName();
  }, [isAuthenticated, session]);


  // Conditionally select the menu array based on the current pathname
  const navPages =
    pathname === "/" ||
      pathname === "/login" ||
      pathname === "/signup" ||
      pathname === "/forget-password" ||
      pathname === "/new-password" ||
      pathname === "/otp" ||
      pathname === "/subscriptions"
      ? Pages
      : PagesRes;

  const handleScroll = (id: string, targetPath: string) => {
    if (targetPath === "/subscriptions") {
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
  function formatSnackName(slug: string): string {
    return slug
      .split('-')                          // split by dash
      .map(word => word.charAt(0).toUpperCase() + word.slice(1)) // capitalize first letter
      .join(' ');                          // join with space
  }

  // 🔹 Get first segment of the path, e.g. "/KFC/cart" => "KFC"
  const dynamicName =
    pathname && pathname !== "/" ? pathname.split("/")[1] : null;
  const brandLabel = dynamicName ? decodeURIComponent(dynamicName) : null;

  return (
    <div className="bg-transparent">
      <div className="flex justify-between items-center mx-[10%] h-[76px]">
        {/* Logo */}
        {pathname === "/" ||
          pathname === "/login" ||
          pathname === "/signup" ||
          pathname === "/forget-password" ||
          pathname === "/new-password" ||
          pathname === "/otp" ||
          pathname === "/subscriptions" ? (
          <Link href={`/`} scroll={false}>
            <h1 className="my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown transition-colors duration-500 ease-in-out cursor-pointer">
              Resto<span className="text-Fbrown">fy</span>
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
                className="relative [&>span]:hover:bg-Forange p-5 [&>span]:hover:w-full [&>span]:w-0 [&>p]:hover:text-Forange cursor-pointer"
              >
                <p
                  className={`${Page.name === "Home" && "hidden"
                    }  mb-1 font-semibold text-[17.3px] duration-300 whitespace-nowrap`}
                >
                  {Page.name}
                </p>
                <span
                  className={`${Page.name === "Home" && "hidden"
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
          pathname === "/subscriptions" ? (
          <div>
            {isAuthenticated && session?.user?.role === "Restaurant" && resName ? (
              <Button
                variant={"default"}
                className="bg-Fbrown hover:bg-Forange m-3 px-[50px] py-[20px] font-semibold text-white text-base"
              >
                <Link href={`/${resName}/dashboard`} scroll={false}>
                  Dashboard
                </Link>
              </Button>
            ) : (
              <Button
                variant={"default"}
                className="bg-Fbrown hover:bg-Forange m-3 px-[50px] py-[20px] font-semibold text-white text-base"
              >
                <Link href={`/demo`} scroll={false} target="_blank">
                  Demo
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div>
            <Button
              variant={"default"}
              className="bg-Fbrown hover:bg-Forange m-3 px-[30px] py-[20px] font-semibold text-white text-base"
            >
              <Link href={`/${dynamicName}/cart`} scroll={false}>
                <p className="flex justify-evenly items-center">
                  <span className="pr-1">
                    <FaCartShopping />
                  </span>{" "}
                  <span className="pl-1">Cart</span>{" "}
                </p>
              </Link>
            </Button>
          </div>
        )}

        {/* Authentication */}
        {isAuthenticated ? (
          <div className="flex items-center gap-4">
            <Link href="/profile" className="font-semibold text-Fbrown">
              {formatSnackName(session?.user?.name || "Profile") }
            </Link>

            <Button
              variant={"default"}
              className="bg-Fbrown hover:bg-Forange m-3 px-[30px] py-[20px] font-semibold text-white text-base"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Logout
            </Button>
          </div>
        ) : (
          <Button
            variant={"default"}
            className="bg-Forange hover:bg-Fbrown m-3 px-[50px] py-[20px] font-semibold text-white text-base"
          >
            <Link href={`/login`} scroll={false}>
              Login
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};

export default NavBar;
