import React from 'react'
import styles from './index.module.scss'
import Link from 'next/link'
import Image from 'next/image'
import { footerMiddleMenu, footerRightMenu, socialLinks } from '@/statics/menu'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faPhoneVolume } from '@fortawesome/pro-light-svg-icons'
export interface IFooterComponent {}

export const Footer = () => {
  return (
    <div
      data-testid={'footer-comp'}
      className={`${styles.container} dark:bg-dark-grey`}
    >
      <div className="max-w-[1148px] md:w-[100%] mx-auto py-10 lg:py-[72px] px-8 flex flex-col">
        <Link href={'/'} className="mb-8">
          <Image
            src={'/images/logo-with-name-horizontal-white.png'}
            width={207.79}
            height={32}
            alt="logo"
          />
        </Link>
        <div className="flex flex-col-reverse md:flex-row justify-between gap-14 lg:gap-32">
          <div className="flex flex-col items-start gap-6">
            <Image
              src={'/cert-trust.png'}
              width={250}
              height={71}
              alt="Monogram certified image"
            />
            <p className="mt-2 opacity-80 text-[14px]">
              &copy;2023 Monogram Health. All Right Reserved
            </p>
            <div className="flex flex-col lg:flex-row gap-4 items-start text-[14px] big:text-[21px] big:flex-col underline ">
              <a href="https://www.monogramhealth.com/terms" target="_blank">
                Terms of Use.
              </a>
              <a
                href="https://www.monogramhealth.com/notice-of-privacy-practices"
                target="_blank"
              >
                Notice of Privacy Practices.
              </a>
              <a
                href="https://www.monogramhealth.com/privacy-policy"
                target="_blank"
              >
                Website Privacy Policy.
              </a>
            </div>
          </div>
          <nav className="flex flex-col md:flex-row flex-wrap gap-x-36 md:gap-x-8 flex-1">
            {footerMiddleMenu.length > 0 && (
              <ul className="flex-1">
                {footerMiddleMenu.map(({ label, link, RightIcon }, idx) => (
                  <li key={idx} className="pb-4">
                    <Link href={link} className="flex gap-2 items-center">
                      {label}
                    </Link>
                  </li>
                ))}
                {socialLinks.length > 0 && (
                  <ul className="flex mt-2 gap-y-6 gap-x-6">
                    {socialLinks.map(({ link, Icon }, idx) => (
                      <li key={idx}>
                        <Link
                          href={link}
                          target="_blank"
                          className="flex items-center"
                          data-testid={'socail-link'}
                        >
                          <FontAwesomeIcon
                            icon={Icon}
                            className="text-white w-4 h-4"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </ul>
            )}
            {footerRightMenu.length > 0 && (
              <ul className="mt-12 md:mt-0 w-full flex-1">
                {footerRightMenu.map(
                  ({ label, link, RightIcon, LeftIcon }, idx) => (
                    <li key={idx} className="pb-2 md:text-right">
                      <Link
                        href={link}
                        className="flex gap-2 items-center md:justify-end"
                      >
                        {LeftIcon && (
                          <FontAwesomeIcon
                            icon={faPhoneVolume}
                            className="text-white w-4 h-4 big:w-6 big:h-6"
                          />
                        )}
                        {label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            )}
          </nav>
        </div>
      </div>
    </div>
  )
}

