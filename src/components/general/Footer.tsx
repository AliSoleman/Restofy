"use client";
import Link from "next/link";
import React from "react";
import { FaFacebookF } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";
import { Button } from "../ui/button";
import { Pages, PagesRes } from "../../utils/navbar";
import { usePathname } from "next/navigation";
import { formatSnackName } from "./NavBar";

const Footer = () => {
  const pathname = usePathname();

  // 🔹 Get first segment of the path, e.g. "/KFC/cart" => "KFC"
  const dynamicName =
    pathname && pathname !== "/" ? pathname.split("/")[1] : null;
  const brandLabel = dynamicName ? formatSnackName(dynamicName) : null;

  // Select Pages for '/', '/login', '/signup', etc.; PagesRes for other routes
  const quickLinks =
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

  return (
    <div>
      <div className="relative flex justify-between bg-[url(/resources/Footer1.webp)] px-[10%] pt-[50px] w-full h-[421px]">
        {/* Left: Brand + Social */}
        <div className="w-[33%]">
          {pathname === "/" ||
          pathname === "/login" ||
          pathname === "/signup" ||
          pathname === "/forget-password" ||
          pathname === "/new-password" ||
          pathname === "/otp" ||
          pathname === "/subscriptions" ||
          pathname === "/profile" ||
          pathname === "/restaurants" ||
          pathname === "/orders" ? (
            <Link href={`/`} scroll={false}>
              <h1 className="my-auto p-3 font-medium text-Forange [&>span]:hover:text-Forange hover:text-Fwhite text-3xl transition-colors duration-500 ease-in-out cursor-pointer">
                Resto
                <span className="text-Fwhite transition-colors duration-500 ease-in-out">
                  fy
                </span>
              </h1>
            </Link>
          ) : (
            <Link href={`/${dynamicName || "demo"}`} scroll={false}>
              <h1 className="my-auto p-3 font-medium text-Forange [&>span]:hover:text-Forange hover:text-Fwhite text-3xl capitalize transition-colors duration-500 ease-in-out cursor-pointer">
                {brandLabel ? (
                  <>
                    {brandLabel.slice(0, 2)}
                    <span className="text-Fwhite transition-colors duration-500 ease-in-out">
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

          <p className="mb-10 px-3 font-normal text-Fwhite text-xl">
            We are here to serve you, contact us today and find out how we can
            help you!
          </p>

          <div className="flex justify-between items-center px-3 w-[65%]">
            <a
              href="#"
              className="flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full size-[40px] text-[27px] transition-colors duration-300 ease-in-out"
              aria-label="Facebook"
            >
              <span>
                <FaFacebookF />
              </span>
            </a>
            <a
              href="#"
              className="flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full size-[40px] text-[27px] transition-colors duration-300 ease-in-out"
              aria-label="Email"
            >
              <span>
                <MdOutlineEmail />
              </span>
            </a>
            <a
              href="#"
              className="flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full size-[40px] text-[27px] transition-colors duration-300 ease-in-out"
              aria-label="Instagram"
            >
              <span>
                <FaInstagram />
              </span>
            </a>
            <a
              href="#"
              className="flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full size-[40px] text-2xl transition-colors duration-300 ease-in-out"
              aria-label="LinkedIn"
            >
              <span>
                <FaLinkedinIn />
              </span>
            </a>
          </div>
        </div>

        {/* Middle: Quick Links */}
        <div className="flex justify-center w-[33%]">
          <div>
            <h1 className="my-auto p-3 font-medium text-Fwhite text-2xl transition-colors duration-500 ease-in-out">
              Quick Links
            </h1>
            <div className="flex flex-col justify-around px-6 h-[65%] text-Fwhite">
              {quickLinks.map((Page, i) => (
                <div
                  className="cursor-pointer"
                  key={i}
                  onClick={() =>
                    handleScroll(
                      Page.link,
                      dynamicName ? `/${dynamicName}` : Page.path
                    )
                  }
                >
                  <p
                    className={`${
                      Page.name == "Contact us" && "hidden"
                    } font-medium hover:text-Forange text-xl transition-colors duration-300 ease-in-out`}
                  >
                    {Page.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="w-[33%]">
          <h1 className="my-auto p-3 font-medium text-Fwhite text-2xl transition-colors duration-500 ease-in-out">
            Contact Us
          </h1>
          <div className="px-[15px]">
            <div>
              <p className="mb-2 font-medium text-Fwhite text-xl transition-colors duration-300 ease-in-out">
                Email
              </p>
              <input className="bg-FlightGray p-3 !border-none rounded-md !outline-none w-full" />
            </div>
            <div className="my-4">
              <p className="mb-2 font-medium text-Fwhite text-xl transition-colors duration-300 ease-in-out">
                Message
              </p>
              <textarea className="bg-FlightGray p-3 !border-none rounded-md !outline-none w-full h-[78px] resize-none" />
            </div>
            <Button
              variant={"default"}
              className="bg-Forange hover:bg-FlightGray px-[40px] py-[20px] font-semibold text-white hover:text-Fbrown text-lg transition-colors duration-500 ease-in-out cursor-pointer"
            >
              Send
            </Button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="bottom-[7.5px] left-[50%] absolute text-white translate-x-[-50%]">
          <p className="opacity-90 font-light text-base tracking-wide cursor-default">
            Copyright © 2025 | Restofy
          </p>
        </div>
      </div>
    </div>
  );
};

export default Footer;
