"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Pages, PagesRes } from "../../utils/navbar";
import { useSession } from "next-auth/react";
import { FaCartShopping, FaBars } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";
import Image from "next/image";

export function formatSnackName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const CORE_PATHS = new Set([
  "/",
  "/login",
  "/signup",
  "/forget-password",
  "/new-password",
  "/otp",
  "/subscriptions",
  "/profile",
  "/restaurants",
  "/orders",
]);

const NavBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  const [resName, setResName] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated && session?.user?.role === "Restaurant") {
      setResName(session.restName as string);
    }
  }, [isAuthenticated, session]);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const isCorePage = CORE_PATHS.has(pathname || "/");

  // choose which menu to render
  const navPages = isCorePage ? Pages : PagesRes;

  // first segment of current path (e.g. "/KFC/cart" → "KFC")
  const dynamicName =
    pathname && pathname !== "/" ? pathname.split("/")[1] : null;
  const brandLabel = dynamicName ? formatSnackName(dynamicName) : null;

  const handleScroll = (id: string, targetPath: string) => {
    // Close mobile menu when navigating
    setIsMobileMenuOpen(false);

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
      <div
        className={`flex items-center mx-auto px-4 sm:px-6 lg:px-8 h-[60px] sm:h-[76px] w-full max-w-7xl`}
      >
        {/* Logo */}
        {isCorePage ? (
          <Link href={`/`} scroll={false}>
            <h1 className="my-auto p-2 sm:p-3 font-medium text-Forange [&>span]:hover:text-Forange lg:text-[27.5px] hover:text-Fbrown text-xl sm:text-2xl transition-colors duration-500 ease-in-out cursor-pointer">
              Resto
              <span className="text-Fbrown transition-colors duration-500 ease-in-out">
                fy
              </span>
            </h1>
          </Link>
        ) : (
          <Link href={`/${dynamicName ?? ""}`} scroll={false}>
            <h1 className="my-auto p-2 sm:p-3 font-medium text-Forange [&>span]:hover:text-Forange lg:text-[27.5px] hover:text-Fbrown text-xl sm:text-2xl capitalize transition-colors duration-500 ease-in-out cursor-pointer">
              {brandLabel ? (
                <>
                  {brandLabel.slice(0, 2)}
                  <span className="text-Fbrown transition-colors duration-500 ease-in-out">
                    {brandLabel.slice(2)}
                  </span>
                </>
              ) : (
                <>
                  De
                  <span className="text-Fbrown transition-colors duration-500 ease-in-out">
                    mo
                  </span>
                </>
              )}
            </h1>
          </Link>
        )}

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex flex-1 justify-center items-center">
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
                  Page.name === "Orders" &&
                  session?.user?.role === "Restaurant" &&
                  "hidden"
                } relative [&>span]:hover:bg-Forange p-3 lg:p-5 [&>span]:hover:w-full [&>span]:w-0 [&>p]:hover:text-Forange cursor-pointer`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) =>
                  (e.key === "Enter" || e.key === " ") &&
                  handleScroll(Page.link, targetBase)
                }
              >
                <p
                  className={`${
                    Page.name === "Home" && "hidden"
                  } mb-1 font-semibold text-sm lg:text-[17.3px] duration-300 whitespace-nowrap`}
                >
                  {Page.name}
                </p>
                <span
                  className={`${
                    Page.name === "Home" && "hidden"
                  } block mx-auto -mt-1 w-0 h-[2.5px] duration-300`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Side Buttons */}
        <div className="flex items-center gap-2 sm:gap-4 ml-auto">
          {isCorePage ? (
            <div className="hidden sm:block">
              {isAuthenticated &&
              session?.user?.role === "Restaurant" &&
              resName ? (
                <Link href={`/${resName}`} scroll={false}>
                  <Button
                    variant={"default"}
                    className="bg-transparent hover:bg-Fbrown px-4 sm:px-6 lg:px-[50px] py-2 sm:py-3 lg:py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-sm sm:text-base transition-all duration-500 ease-in-out"
                  >
                    {formatSnackName(resName)}
                  </Button>
                </Link>
              ) : (
                <Link href={`/demo`} scroll={false} target="_blank">
                  <Button
                    variant={"outline"}
                    className="bg-transparent hover:bg-Fbrown px-4 sm:px-6 lg:px-[50px] py-2 sm:py-3 lg:py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-sm sm:text-base transition-all duration-500 ease-in-out"
                  >
                    Demo
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="hidden sm:block">
              {isAuthenticated &&
                session?.user?.role === "Restaurant" &&
                resName && (
                  <Link href={`/${resName}/dashboard`} scroll={false}>
                    <Button
                      variant={"default"}
                      className="bg-transparent hover:bg-Fbrown px-4 sm:px-6 lg:px-[50px] py-2 sm:py-3 lg:py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-Fbrown hover:text-white text-sm sm:text-base transition-all duration-500 ease-in-out"
                    >
                      Dashboard
                    </Button>
                  </Link>
                )}
            </div>
          )}

          {isAuthenticated && (
            <div className="flex items-center gap-x-1 sm:gap-x-2">
              {isCorePage ? null : (
                <Link
                  href={`/${dynamicName}/cart`}
                  className="font-semibold text-Fbrown"
                >
                  <div className="flex justify-center items-center hover:bg-Forange p-2 sm:p-1 border hover:border-Fbrown border-transparent rounded-full size-[40px] sm:size-[50px] transition-all duration-500 ease-in-out">
                    <FaCartShopping size={20} className="sm:hidden" />
                    <FaCartShopping size={35} className="hidden sm:block !size-[29px]" />
                  </div>
                </Link>
              )}
              <Link href="/profile" className="font-semibold text-Fbrown">
                <div className="flex justify-center items-center hover:bg-Forange p-2 sm:p-1 border hover:border-Fbrown border-transparent rounded-full size-[40px] sm:size-[50px] transition-all duration-500 ease-in-out">
                  <Image
                    src={"/resources/user.png"}
                    alt="Profile"
                    className="size-[30px] max-md:size-[24px] object-center object-cover"
                    width={40}
                    height={40}
                  />
                </div>
              </Link>
            </div>
          )}

          {!isAuthenticated && (
            <Link href={`/login`} scroll={false}>
              <Button
                variant={"default"}
                className="bg-Forange hover:bg-Fbrown px-4 sm:px-6 lg:px-[50px] py-2 sm:py-3 lg:py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-white text-sm sm:text-base transition-all duration-500 ease-in-out"
              >
                Login
              </Button>
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-Fbrown hover:text-Forange transition-colors duration-300"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white/95 shadow-lg backdrop-blur-sm border-gray-200 border-t overflow-hidden">
          <div className="space-y-2 px-4 py-4">
            {/* Mobile Navigation Links */}
            {navPages.map((Page, i) => {
              const targetBase = isCorePage
                ? Page.path
                : `/${dynamicName ?? ""}`;
              return (
                <div
                  key={i}
                  onClick={() => handleScroll(Page.link, targetBase)}
                  className={`${Page.name === "Home" && "hidden"} ${
                    Page.name === "Orders" && !isAuthenticated && "hidden"
                  } ${
                    Page.name === "Orders" &&
                    session?.user?.role === "Restaurant" &&
                    "hidden"
                  } p-3 rounded-lg hover:bg-Forange/10 cursor-pointer transition-colors duration-300`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    (e.key === "Enter" || e.key === " ") &&
                    handleScroll(Page.link, targetBase)
                  }
                >
                  <p className="font-semibold text-Fbrown hover:text-Forange transition-colors duration-300">
                    {Page.name}
                  </p>
                </div>
              );
            })}

            {/* Mobile Buttons */}
            <div className="space-y-3 pt-4 border-gray-200 border-t">
              {isCorePage ? (
                <>
                  {isAuthenticated &&
                  session?.user?.role === "Restaurant" &&
                  resName ? (
                    <Link href={`/${resName}`} scroll={false} className="block">
                      <Button
                        variant={"default"}
                        className="bg-transparent hover:bg-Fbrown border-2 border-Forange hover:border-Fbrown w-full font-semibold text-Fbrown hover:text-white transition-all duration-500 ease-in-out"
                      >
                        {formatSnackName(resName)}
                      </Button>
                    </Link>
                  ) : (
                    <Link
                      href={`/demo`}
                      scroll={false}
                      target="_blank"
                      className="block"
                    >
                      <Button
                        variant={"outline"}
                        className="bg-transparent hover:bg-Fbrown border-2 border-Forange hover:border-Fbrown w-full font-semibold text-Fbrown hover:text-white transition-all duration-500 ease-in-out"
                      >
                        Demo
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  {isAuthenticated &&
                    session?.user?.role === "Restaurant" &&
                    resName && (
                      <Link
                        href={`/${resName}/dashboard`}
                        scroll={false}
                        className="block"
                      >
                        <Button
                          variant={"default"}
                          className="bg-transparent hover:bg-Fbrown border-2 border-Forange hover:border-Fbrown w-full font-semibold text-Fbrown hover:text-white transition-all duration-500 ease-in-out"
                        >
                          Dashboard
                        </Button>
                      </Link>
                    )}
                </>
              )}

              {!isAuthenticated && (
                <Link href={`/login`} scroll={false} className="block">
                  <Button
                    variant={"default"}
                    className="bg-Forange hover:bg-Fbrown border-2 border-Forange hover:border-Fbrown w-full font-semibold text-white transition-all duration-500 ease-in-out"
                  >
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NavBar;
