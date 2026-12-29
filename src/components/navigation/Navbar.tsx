"use client";

import Link from "next/link";

import { FaGithub, FaInstagram } from "react-icons/fa";

import { GITHUB_OWNER, GITHUB_REPO } from "@/services/constant";

import Logo from "../shared/Logo";

const GITHUB_REPO_URL =
  GITHUB_OWNER && GITHUB_REPO
    ? `https://github.com/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_REPO)}`
    : "https://github.com/PrivateStack-TownHall/Syllabus";

export default function Navbar() {
  return (
    <header className="bg-vica-gradient flex h-16 items-center justify-between border-b border-white/10 px-8">
      {/* Left */}
      <Logo />

      {/* Right */}
      <div className="flex items-center gap-6">
        <Link
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub Syllabus Repository"
          className="text-white/80 transition-all hover:text-white"
        >
          <FaGithub size={22} />
        </Link>

        <Link
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className="text-white/80 transition-all hover:text-white"
        >
          <FaInstagram size={22} />
        </Link>
      </div>
    </header>
  );
}
