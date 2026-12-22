import React, { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { api } from './api/client.js'
import AiChatWidget from './components/AiChatWidget.jsx'
import FloatingContact from './components/FloatingContact.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import AboutPage from './pages/AboutPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import DownloadsPage from './pages/DownloadsPage.jsx'
import GalleryPage from './pages/GalleryPage.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductCategoryPage from './pages/ProductCategoryPage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import SparePartsPage from './pages/SparePartsPage.jsx'

export default function App() {
  const [site, setSite] = useState(null)
  const [categories, setCategories] = useState([])
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  const reloadSite = useCallback(() => {
    Promise.all([api.getSite(), api.getCategories()])
      .then(([siteData, catsData]) => {
        setSite(siteData)
        setCategories(catsData)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    reloadSite()
  }, [reloadSite])

  if (isAdmin) {
    return (
      <>
        <ScrollToTop />
        <Routes>
          <Route path="/admin/*" element={<AdminPage onSiteUpdated={reloadSite} />} />
        </Routes>
      </>
    )
  }

  return (
    <div className="app-shell">
      <ScrollToTop />
      <Header site={site} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage site={site} />} />
          <Route path="/about" element={<AboutPage categories={categories} />} />
          <Route
            path="/products/:slug"
            element={<ProductCategoryPage categories={categories} />}
          />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/ro-spare-parts" element={<SparePartsPage />} />
          <Route path="/downloads" element={<DownloadsPage categories={categories} />} />
          <Route path="/shop" element={<ShopPage categories={categories} />} />
          <Route
            path="/contact"
            element={<ContactPage site={site} categories={categories} />}
          />
          <Route path="*" element={<HomePage site={site} />} />
        </Routes>
      </main>
      <Footer site={site} />
      <AiChatWidget />
      <FloatingContact site={site} />
    </div>
  )
}
