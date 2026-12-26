import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

type ArchivePaginationProps = {
  getHref: (page: number) => string
  label: string
  page: number
  totalPages: number
}

const arrowClass = 'grid size-10 place-items-center rounded-xl border border-border hover:text-primary'

export function ArchivePagination({ getHref, label, page, totalPages }: ArchivePaginationProps) {
  if (totalPages <= 1) return null

  const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1,
  )

  return (
    <nav
      aria-label={label}
      className="mt-8 flex items-center justify-between rounded-2xl border border-border bg-white p-3"
    >
      <p className="hidden font-caption text-caption text-text-body sm:block">
        Halaman {page} dari {totalPages}
      </p>
      <div className="ml-auto flex items-center gap-2">
        {page > 1 ? (
          <Link aria-label="Halaman sebelumnya" className={arrowClass} href={getHref(page - 1)}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
        {visiblePages.map((number, index) => (
          <span className="contents" key={number}>
            {index > 0 && number - visiblePages[index - 1] > 1 ? (
              <span className="px-1 text-text-body">…</span>
            ) : null}
            <Link
              aria-current={number === page ? 'page' : undefined}
              className={`grid size-10 place-items-center rounded-xl border font-label-sm text-label-sm font-bold ${number === page ? 'border-primary bg-primary text-white' : 'border-border hover:text-primary'}`}
              href={getHref(number)}
            >
              {number}
            </Link>
          </span>
        ))}
        {page < totalPages ? (
          <Link aria-label="Halaman berikutnya" className={arrowClass} href={getHref(page + 1)}>
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  )
}
