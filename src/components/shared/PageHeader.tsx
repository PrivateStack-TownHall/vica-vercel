"use client";

import { Fragment } from "react";
import Link from "next/link";

import { motion } from "framer-motion";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface BreadcrumbItemType {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItemType[];
}

export default function PageHeader({
  title,
  description,
  breadcrumbs = [],
}: PageHeaderProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 16,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
      }}
      className="mb-4"
    >
      {/* Breadcrumb */}
      {breadcrumbs.length > 0 && (
        <Breadcrumb className="mb-1.5">
          <BreadcrumbList className="text-xs">
            {breadcrumbs.map((item, index) => (
              <Fragment key={`${item.label}-${index}`}>
                <BreadcrumbItem>
                  {item.href ? (
                    <BreadcrumbLink
                      asChild
                      className="
                        text-slate-500
                        transition-colors
                        hover:text-[#5477A6]
                      "
                    >
                      <Link href={item.href}>{item.label}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>

                {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      )}

      {/* Title */}
      {title && (
        <motion.h1
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.1,
            duration: 0.4,
          }}
          className="
            text-2xl
            font-bold
            tracking-tight
            text-[#0D1B2A]
            md:text-3xl
          "
        >
          {title}
        </motion.h1>
      )}

      {/* Description */}
      {description && (
        <motion.p
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.15,
            duration: 0.4,
          }}
          className="
            mt-1
            max-w-3xl
            text-sm
            leading-5
            text-slate-500
          "
        >
          {description}
        </motion.p>
      )}
    </motion.div>
  );
}
