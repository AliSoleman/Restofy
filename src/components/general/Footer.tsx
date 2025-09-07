"use client";
import Link from "next/link";
import React, { useState } from "react";
import { FaFacebookF } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";
import { Button } from "../ui/button";
import { Pages, PagesRes } from "../../utils/navbar";
import { usePathname, useRouter } from "next/navigation";
import { formatSnackName } from "./NavBar";
import axios from "axios";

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

const Footer = () => {
  const pathname = usePathname();
  const router = useRouter();

  const isCorePage = CORE_PATHS.has(pathname || "/");

  // first segment e.g. "/KFC/cart" → "KFC"
  const dynamicName =
    pathname && pathname !== "/" ? pathname.split("/")[1] : null;
  const brandLabel = dynamicName ? formatSnackName(dynamicName) : null;

  // Pick menu set based on page kind
  const quickLinks = isCorePage ? Pages : PagesRes;

  // Contact form state
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const handleScroll = (id: string, targetBasePath: string) => {
    // full-page routes (no hash sections)
    if (targetBasePath === "/subscriptions" || targetBasePath === "/orders") {
      router.push(targetBasePath);
      return;
    }

    // same page → smooth scroll
    if (pathname === targetBasePath) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
      // section not mounted yet: push hash
      router.push(`${targetBasePath}#${id}`);
      return;
    }

    // different page → push with hash (your Home already reads hash and scrolls)
    router.push(`${targetBasePath}#${id}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !message.trim()) {
      setSubmitStatus("error");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitStatus("idle");

      if (isCorePage) {
        // For Restofy main site
        await axios.post("/api/ContactUs/ContactUsRestofy", {
          email: email.trim(),
          message: message.trim(),
        });
      } else {
        // For restaurant pages
        await axios.post("/api/ContactUs/ContactUsRestaurant", {
          RestaurantName: dynamicName,
          email: email.trim(),
          message: message.trim(),
        });
        console.log("Message sent to restaurant");
        console.log("RestaurantName", dynamicName);
        console.log("email", email.trim());
        console.log("message", message.trim());
      }

      setSubmitStatus("success");
      setEmail("");
      setMessage("");
    } catch (error) {
      console.error("Contact form error:", error);
      setSubmitStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="relative flex justify-between bg-[url(/resources/Footer1.webp)] px-[10%] pt-[50px] w-full h-[421px]">
        {/* Left: Brand + Social */}
        <div className="w-[33%]">
          {isCorePage ? (
            <Link href={`/`} scroll={false}>
              <h1 className="my-auto p-3 font-medium text-Forange [&>span]:hover:text-Forange hover:text-Fwhite text-3xl transition-colors duration-500 ease-in-out cursor-pointer">
                Resto<span className="text-Fwhite transition-colors duration-500 ease-in-out">fy</span>
              </h1>
            </Link>
          ) : (
            <Link href={`/${dynamicName || "demo"}`} scroll={false}>
              <h1 className="my-auto p-3 font-medium text-Forange [&>span]:hover:text-Forange hover:text-Fwhite text-3xl capitalize transition-colors duration-500 ease-in-out cursor-pointer">
                {brandLabel ? (
                  <>
                    {brandLabel.slice(0, 2)}
                    <span className="text-Fwhite transition-colors duration-500 ease-in-out">{brandLabel.slice(2)}</span>
                  </>
                ) : (
                  <>
                    De<span className="text-Fwhite transition-colors duration-500 ease-in-out">mo</span>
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
              {quickLinks.map((Page, i) => {
                // base is "/" or restaurant root depending on where we are
                const targetBase = isCorePage ? Page.path : `/${dynamicName ?? ""}`;
                return (
                  <div
                    className="cursor-pointer"
                    key={i}
                    onClick={() => handleScroll(Page.link, targetBase)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) =>
                      (e.key === "Enter" || e.key === " ") &&
                      handleScroll(Page.link, targetBase)
                    }
                  >
                    <p
                      className={`${
                        Page.name === "Contact us" && "hidden"
                      } font-medium hover:text-Forange text-xl transition-colors duration-300 ease-in-out`}
                    >
                      {Page.name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="w-[33%]">
          <h1 className="my-auto p-3 font-medium text-Fwhite text-2xl transition-colors duration-500 ease-in-out">
            Contact Us
          </h1>
          <form onSubmit={handleSubmit} className="px-[15px]">
            <div>
              <p className="mb-2 font-medium text-Fwhite text-xl transition-colors duration-300 ease-in-out">
                Email
              </p>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-FlightGray p-3 !border-none rounded-md !outline-none w-full" 
                required
              />
            </div>
            <div className="my-4">
              <p className="mb-2 font-medium text-Fwhite text-xl transition-colors duration-300 ease-in-out">
                Message
              </p>
              <textarea 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="bg-FlightGray p-3 !border-none rounded-md !outline-none w-full h-[78px] resize-none" 
                required
              />
            </div>
            
            {/* Status Messages */}
            {submitStatus === "success" && (
              <p className="mb-2 text-green-400 text-sm">Message sent successfully!</p>
            )}
            {submitStatus === "error" && (
              <p className="mb-2 text-red-400 text-sm">Failed to send message. Please try again.</p>
            )}
            
            <Button
              type="submit"
              variant={"default"}
              disabled={submitting}
              className="bg-Forange hover:bg-FlightGray px-[40px] py-[20px] font-semibold text-white hover:text-Fbrown text-lg transition-colors duration-500 ease-in-out cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Sending..." : "Send"}
            </Button>
          </form>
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
