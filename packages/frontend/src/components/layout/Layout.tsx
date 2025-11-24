import { FC, PropsWithChildren } from 'react'

import Extra from '~~/components/layout/Extra'
import Footer from '~~/components/layout/Footer'
import Header from '~~/components/layout/Header'

const Layout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 w-full">
        {children}
      </main>
      <Footer />
      <Extra />
    </div>
  )
}

export default Layout
