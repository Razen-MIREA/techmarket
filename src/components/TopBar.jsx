import { site, formatRub } from '../siteConfig'

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="topbar__inner">
        <p className="topbar__info">
          Бесплатная доставка от {formatRub(site.delivery.freeFrom)} · {site.hoursShort}
        </p>
        <a className="topbar__phone" href={site.phoneHref}>
          {site.phone}
        </a>
      </div>
    </div>
  )
}
