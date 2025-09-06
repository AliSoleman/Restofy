"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Pages, PagesRes } from "../../utils/navbar";
import { useSession } from "next-auth/react";
import { FaCartShopping } from "react-icons/fa6";
import Image from "next/image";

export function formatSnackName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const CORE_PATHS = new Set([
  "/", "/login", "/signup", "/forget-password", "/new-password", "/otp",
  "/subscriptions", "/profile", "/restaurants", "/orders",
]);

const NavBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  const [resName, setResName] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && session?.user?.role === "Restaurant") {
      setResName(session.restName as string);
    }
  }, [isAuthenticated, session]);

  const isCorePage = CORE_PATHS.has(pathname || "/");

  // choose which menu to render
  const navPages = isCorePage ? Pages : PagesRes;

  // first segment of current path (e.g. "/KFC/cart" → "KFC")
  const dynamicName = pathname && pathname !== "/" ? pathname.split("/")[1] : null;
  const brandLabel = dynamicName ? formatSnackName(dynamicName) : null;

  const handleScroll = (id: string, targetPath: string) => {
    // special routes that are full pages
    if (targetPath === "/subscriptions" || targetPath === "/orders") {
      router.push(targetPath);
      return;
    }

    // same page: just scroll
    if (pathname === targetPath) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
      // section not mounted yet: push hash
      router.push(`${targetPath}#${id}`);
      return;
    }

    // different page: push with hash (Home page has a useEffect to read hash and scroll)
    router.push(`${targetPath}#${id}`);
  };

  return (
    <div className="bg-transparent">
      <div className={`flex justify-between items-center mx-auto min-w-[80%] h-[76px] w-[80%]`}>
        {/* Logo */}
        {isCorePage ? (
          <Link href={`/`} scroll={false}>
            <h1 className="my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown transition-colors duration-500 ease-in-out cursor-pointer">
              Resto<span className='text-Fbrown transition-colors duration-500 ease-in-out'>fy</span>
            </h1>
          </Link>
        ) : (
          <Link href={`/${dynamicName ?? ""}`} scroll={false}>
            <h1 className="my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown capitalize transition-colors duration-500 ease-in-out cursor-pointer">
              {brandLabel ? (
                <>
                  {brandLabel.slice(0, 2)}
                  <span className="text-Fbrown transition-colors duration-500 ease-in-out">{brandLabel.slice(2)}</span>
                </>
              ) : (
                <>
                  De<span className="text-Fbrown transition-colors duration-500 ease-in-out">mo</span>
                </>
              )}
            </h1>
          </Link>
        )}

        {/* Navigation Links */}
        <div className="flex justify-between items-center">
          {navPages.map((Page, i) => {
            // base path logic: main site vs restaurant site
            const targetBase = isCorePage ? Page.path : `/${dynamicName ?? ""}`;
            return (
              <div
                key={i}
                onClick={() => handleScroll(Page.link, targetBase)}
                className={`${Page.name === "Home" && "hidden"} ${
                  Page.name === "Orders" && !isAuthenticated && "hidden"
                } ${
                  Page.name === "Orders" && session?.user?.role === "Restaurant" && "hidden"
                } relative [&>span]:hover:bg-Forange p-5 [&>span]:hover:w-full [&>span]:w-0 [&>p]:hover:text-Forange cursor-pointer`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleScroll(Page.link, targetBase)}
              >
                <p className={`${Page.name === "Home" && "hidden"} mb-1 font-semibold text-[17.3px] duration-300 whitespace-nowrap`}>
                  {Page.name}
                </p>
                <span className={`${Page.name === "Home" && "hidden"} block mx-auto -mt-1.5 w-0 h-0.5 duration-300`} />
              </div>
            );
          })}
        </div>

        {/* Right Side Buttons */}
        {isCorePage ? (
          <div>
            {isAuthenticated && session?.user?.role === "Restaurant" && resName ? (
              <Link href={`/${resName}`} scroll={false}>
                <Button
                  variant={"default"}
                  className="bg-transparent hover:bg-Fbrown px-[50px] py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-base transition-all duration-500 ease-in-out"
                >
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
            {isAuthenticated && session?.user?.role === "Restaurant" && resName && (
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
            {isCorePage ? null : (
              <Link href={`/${dynamicName}/cart`} className="mx-[10px] font-semibold text-Fbrown">
                <div className="flex justify-center items-center hover:bg-Forange p-3 border hover:border-Fbrown border-transparent rounded-full size-[50px] transition-all duration-500 ease-in-out">
                  <FaCartShopping size={27} />
                </div>
              </Link>
            )}
            <Link href="/profile" className="mx-[10px] font-semibold text-Fbrown">
              <div className="hover:bg-Forange p-3 border hover:border-Fbrown border-transparent rounded-full size-[50px] transition-all duration-500 ease-in-out">
                <Image src={"/resources/user.png"} alt="Profile" width={32} height={32} className="min-size-[30px]" />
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
