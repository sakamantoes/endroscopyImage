import React from 'react'
import { motion } from 'framer-motion'
import { Stethoscope, Brain } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const Navbar = ({ activeTab, tabs, navigate }) => {
  const location = useLocation()

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex items-center space-x-2"
            >
              <div className="relative">
                <Brain className="w-8 h-8 text-blue-600" />
                <Stethoscope className="w-5 h-5 text-blue-500 absolute -bottom-1 -right-1" />
              </div>
              <Link to="/" className="hover:no-underline">
                <div>
                  <h1 className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
                    Endoscopy DL System
                  </h1>
                  <p className="text-xs text-gray-500">Medical Image Analysis Platform</p>
                </div>
              </Link>
            </motion.div>
          </div>

          <div className="flex items-center space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = location.pathname === tab.path || 
                (tab.path === '/' && location.pathname === '/')
              
              return (
                <Link
                  key={tab.id}
                  to={tab.path}
                  className={`relative px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className={`absolute inset-0 rounded-lg ${tab.color}`}
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="relative z-10 font-medium text-sm">
                    {tab.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar