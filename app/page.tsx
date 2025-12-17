'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ArrowRight, Server, Activity, Zap, RefreshCw, Globe2, ChevronDown, FileJson, FileSpreadsheet, TableIcon, MapPin, Maximize2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeroStats } from '@/components/dashboard/HeroStats';
import { VersionDistribution } from '@/components/dashboard/VersionDistribution';
import { StatusChart } from '@/components/dashboard/StatusChart';
import { TopNodes } from '@/components/dashboard/TopNodes';
import { NetworkMap } from '@/components/dashboard/NetworkMap';
import { BubbleChart } from '@/components/dashboard/BubbleChart';
import { LiveActivity } from '@/components/dashboard/LiveActivity';
import { PerformanceGauge } from '@/components/dashboard/PerformanceGauge';
import { StorageChart } from '@/components/dashboard/StorageChart';
import { RegionalDistribution } from '@/components/dashboard/RegionalDistribution';
import { NetworkHealthChart } from '@/components/dashboard/NetworkHealthChart';
import { StorageTreemap } from '@/components/dashboard/StorageTreemap';
import { HealthDistribution } from '@/components/dashboard/HealthDistribution';
import { UptimeLeaderboard } from '@/components/dashboard/UptimeLeaderboard';
import { NetworkPulse } from '@/components/dashboard/NetworkPulse';
import { NodeTimeline } from '@/components/dashboard/NodeTimeline';
import { VersionCompliance } from '@/components/dashboard/VersionCompliance';
import { OperatorTools } from '@/components/dashboard/OperatorTools';
import { CityMap } from '@/components/dashboard/CityMap';
import { ErrorState } from '@/components/common/ErrorState';
import { InfoTooltip } from '@/components/common/MetricTooltip';
import { NodeTable } from '@/components/nodes/NodeTable';
import { QuickCompare } from '@/components/dashboard/QuickCompare';
import { useStats, useNodes } from '@/hooks/useNodes';

// Dynamically import 3D components
const StorageCapacity3D = dynamic(
  () => import('@/components/dashboard/StorageCapacity3D').then((mod) => mod.StorageCapacity3D),
  { ssr: false, loading: () => <div className="h-[500px] animate-pulse bg-muted rounded-lg" /> }
);

const DataFlowVisualization = dynamic(
  () => import('@/components/dashboard/DataFlowVisualization').then((mod) => mod.DataFlowVisualization),
  { ssr: false, loading: () => <div className="h-[500px] animate-pulse bg-muted rounded-lg" /> }
);

const UptimeDistribution3D = dynamic(
  () => import('@/components/dashboard/UptimeDistribution3D').then((mod) => mod.UptimeDistribution3D),
  { ssr: false, loading: () => <div className="h-[450px] animate-pulse bg-muted rounded-lg" /> }
);

const Network3D = dynamic(
  () => import('@/components/dashboard/Network3D').then((mod) => mod.Network3D),
  { ssr: false, loading: () => <div className="h-[550px] animate-pulse bg-muted rounded-lg" /> }
);

const FibonacciHealth3D = dynamic(
  () => import('@/components/dashboard/FibonacciHealth3D').then((mod) => mod.FibonacciHealth3D),
  { ssr: false, loading: () => <div className="h-[500px] animate-pulse bg-muted rounded-lg" /> }
);

const ParticleGalaxy3D = dynamic(
  () => import('@/components/dashboard/ParticleGalaxy3D').then((mod) => mod.ParticleGalaxy3D),
  { ssr: false, loading: () => <div className="h-[500px] animate-pulse bg-muted rounded-lg" /> }
);

const VersionHelix3D = dynamic(
  () => import('@/components/dashboard/VersionHelix3D').then((mod) => mod.VersionHelix3D),
  { ssr: false, loading: () => <div className="h-[500px] animate-pulse bg-muted rounded-lg" /> }
);

// Dynamically import 3D components to avoid SSR issues
const NetworkGlobe = dynamic(
  () => import('@/components/three/NetworkGlobe').then((mod) => mod.NetworkGlobe),
  { ssr: false, loading: () => <div className="w-full h-full animate-pulse bg-gradient-to-br from-xandeum-dark to-slate-900 rounded-lg" /> }
);


export default function DashboardPage() {
  const { data: statsData, error: statsError, isLoading: statsLoading, mutate: mutateStats } = useStats();
  const { data: nodesData, error: nodesError, isLoading: nodesLoading, mutate: mutateNodes } = useNodes();
  const [compareSelection, setCompareSelection] = useState<string[]>([]);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  const isLoading = statsLoading || nodesLoading;
  const error = statsError || nodesError;

  const handleRefresh = () => {
    mutateStats();
    mutateNodes();
  };

  const exportToJSON = () => {
    if (!nodesData?.nodes) return;
    const dataStr = JSON.stringify(nodesData.nodes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xandeum-pnodes-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    if (!nodesData?.nodes) return;
    const headers = ['pubkey', 'ip', 'status', 'healthScore', 'uptime', 'version', 'storage_committed', 'storage_used', 'is_public'];
    const rows = nodesData.nodes.map(n => [
      n.pubkey, n.ip, n.status, n.healthScore, n.uptime, n.version, n.storage_committed, n.storage_used, n.is_public
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xandeum-pnodes-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <div className="container py-8">
        <ErrorState
          title="Failed to load dashboard"
          message="Could not connect to pRPC endpoint. Please check your configuration."
          onRetry={handleRefresh}
        />
      </div>
    );
  }

  const onlineNodes = nodesData?.nodes?.filter(n => n.status === 'online').length || 0;
  const totalNodes = nodesData?.nodes?.length || 0;

  return (
    <div className="min-h-screen">
      {/* FULLSCREEN MAP MODAL */}
      {isMapModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm"
          onClick={() => setIsMapModalOpen(false)}
        >
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-50 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white"
            onClick={() => setIsMapModalOpen(false)}
          >
            <X className="h-6 w-6" />
          </Button>
          <div className="w-full h-full" onClick={(e) => e.stopPropagation()}>
            {nodesData?.nodes && nodesData.nodes.length > 0 && (
              <NetworkGlobe
                nodes={nodesData.nodes}
                className="w-full h-full"
                size="hero"
                showLegend={true}
                showStats={true}
              />
            )}
          </div>
        </motion.div>
      )}

      {/* HERO SECTION - Neobrutalism Style */}
      <section className="relative min-h-[80vh] lg:min-h-[90vh] overflow-hidden py-8 lg:py-12 bg-gradient-to-br from-yellow-200 via-orange-200 to-pink-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Dot pattern background */}
        <div className="absolute inset-0 -z-10 bg-dots-brutal opacity-20" />

        {/* Bold geometric shapes */}
        <motion.div
          className="absolute top-20 left-10 w-[200px] h-[200px] bg-xandeum-orange border-4 border-black shadow-brutal-xl"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-[150px] h-[150px] bg-xandeum-purple border-4 border-black shadow-brutal-lg"
          animate={{ rotate: [360, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute top-1/2 right-1/4 w-[100px] h-[100px] bg-green-400 border-4 border-black shadow-brutal"
          animate={{ y: [-20, 20, -20] }}
          transition={{ duration: 5, repeat: Infinity }}
        />

        <div className="container relative z-10 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[70vh] lg:min-h-[80vh]">
            {/* LEFT COLUMN - Title, description, buttons, stats */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col justify-center"
            >
              {/* Branding */}
              <motion.div 
                className="flex items-center gap-3 mb-6"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <motion.div
                  whileHover={{ scale: 1.05, rotate: -2 }}
                  transition={{ duration: 0.2 }}
                >
                  <Image src="/favicon.png" alt="Xandeum" width={48} height={48} className="border-4 border-black shadow-brutal transition-all duration-300" />
                </motion.div>
                <motion.div
                  className="flex items-center gap-2 px-4 py-2 bg-green-400 border-3 border-black shadow-brutal-sm"
                  animate={{ y: [-2, 2, -2] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.span 
                    className="w-3 h-3 bg-black"
                    animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                  <span className="text-sm font-black uppercase tracking-wider text-black">LIVE</span>
                </motion.div>
              </motion.div>

              {/* Title */}
              <motion.h1 
                className="text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter mb-6 leading-none"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <motion.span 
                  className="inline-block bg-white dark:bg-black text-black dark:text-white px-4 py-2 border-4 border-black shadow-brutal-lg transform -rotate-1"
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  Xandeum
                </motion.span>
                <br />
                <motion.span 
                  className="inline-block bg-xandeum-orange text-black px-4 py-2 border-4 border-black shadow-brutal-orange transform rotate-1 mt-4"
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  pNodes
                </motion.span>
              </motion.h1>

              <motion.p 
                className="text-xl md:text-2xl font-bold text-black dark:text-white mb-8 max-w-lg uppercase tracking-wide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                Global decentralized storage network{' '}
                <motion.span
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  className="inline-block"
                >
                  🚀
                </motion.span>
              </motion.p>

              {/* Buttons */}
              <div className="flex flex-wrap items-center gap-4 mb-10">
                <Link href="/nodes">
                  <Button variant="xandeum" size="lg">
                    <Server className="mr-2 h-5 w-5" />
                    Explore Nodes
                  </Button>
                </Link>
                <Link href="/compare">
                  <Button variant="outline" size="lg">
                    Compare Nodes
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {/* Stats Row - Neobrutalism Cards */}
              <motion.div 
                className="flex flex-wrap items-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <motion.div 
                  className="p-4 bg-white dark:bg-gray-900 border-4 border-black shadow-brutal"
                  whileHover={{ y: -4, scale: 1.02, boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.p 
                    className="text-4xl font-black text-black dark:text-white"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.8, type: "spring" }}
                  >
                    {totalNodes}
                  </motion.p>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">Total Nodes</p>
                </motion.div>
                <motion.div 
                  className="p-4 bg-green-400 border-4 border-black shadow-brutal-green"
                  whileHover={{ y: -4, scale: 1.02, boxShadow: "8px 8px 0px 0px #22c55e" }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.p 
                    className="text-4xl font-black text-black"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.9, type: "spring" }}
                  >
                    {onlineNodes}
                  </motion.p>
                  <p className="text-xs font-bold uppercase tracking-wider text-black/70">Online</p>
                </motion.div>
                <motion.div 
                  className="p-4 bg-xandeum-orange border-4 border-black shadow-brutal-orange"
                  whileHover={{ y: -4, scale: 1.02, boxShadow: "8px 8px 0px 0px #F3771F" }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.p 
                    className="text-4xl font-black text-black"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 1.0, type: "spring" }}
                  >
                    {totalNodes > 0 ? Math.round((onlineNodes / totalNodes) * 100) : 0}%
                  </motion.p>
                  <p className="text-xs font-bold uppercase tracking-wider text-black/70">Uptime</p>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* RIGHT COLUMN - Map */}
            <motion.div
              initial={{ opacity: 0, x: 30, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="flex items-center justify-center"
            >
              <div className="relative w-full max-w-[500px] aspect-square border-4 border-black shadow-brutal-xl bg-white dark:bg-black overflow-hidden">
                {/* Globe */}
                <div className="absolute inset-0">
                  {nodesData?.nodes && nodesData.nodes.length > 0 ? (
                    <NetworkGlobe
                      nodes={nodesData.nodes}
                      className="w-full h-full"
                      size="large"
                      showLegend={false}
                      showStats={false}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Globe2 className="h-20 w-20 text-xandeum-orange animate-spin" />
                    </div>
                  )}
                </div>

                {/* Expand button */}
                <Button
                  variant="warning"
                  size="sm"
                  className="absolute top-4 right-4"
                  onClick={() => setIsMapModalOpen(true)}
                >
                  <Maximize2 className="h-4 w-4 mr-2" />
                  EXPAND
                </Button>

                {/* Label */}
                <div className="absolute bottom-4 left-4 px-4 py-2 bg-xandeum-orange border-3 border-black shadow-brutal">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-black" />
                    <span className="text-sm font-black uppercase text-black">Global Network</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Scroll indicator - Neobrutalism style */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 10, 0] }}
            transition={{ 
              opacity: { duration: 0.5, delay: 1 },
              y: { repeat: Infinity, duration: 2, ease: 'easeInOut' }
            }}
          >
            <motion.div 
              className="p-3 bg-yellow-300 border-3 border-black shadow-brutal cursor-pointer"
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronDown className="h-6 w-6 text-black" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* NODE TABLE - Primary Feature after Hero */}
      <section className="container py-12 bg-white dark:bg-black">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card className="overflow-hidden bg-white dark:bg-gray-900">
            <CardHeader className="pb-4 bg-gradient-to-r from-xandeum-orange via-xandeum-purple to-xandeum-blue border-b-4 border-black">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-black border-3 border-white shadow-brutal">
                    <TableIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2 text-black">
                      All pNodes
                      <InfoTooltip term="pnodes" />
                    </CardTitle>
                    <p className="text-sm font-bold text-black/70">
                      Select nodes to compare performance metrics
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="success" size="sm" onClick={exportToJSON} disabled={!nodesData?.nodes}>
                    <FileJson className="h-4 w-4 mr-1" />
                    JSON
                  </Button>
                  <Button variant="warning" size="sm" onClick={exportToCSV} disabled={!nodesData?.nodes}>
                    <FileSpreadsheet className="h-4 w-4 mr-1" />
                    CSV
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={isLoading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick Compare - Shows when 2+ nodes selected */}
              {compareSelection.length >= 2 && (
                <QuickCompare
                  selectedPubkeys={compareSelection}
                  nodes={nodesData?.nodes || []}
                  onClear={() => setCompareSelection([])}
                  onRemove={(pubkey) => setCompareSelection(prev => prev.filter(p => p !== pubkey))}
                />
              )}

              <NodeTable
                nodes={nodesData?.nodes || []}
                showSearch={true}
                showPagination={true}
                showCompare={true}
                pageSize={15}
                selectedForCompare={compareSelection}
                onCompareSelectionChange={setCompareSelection}
              />
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Main Content */}
      <div className="container py-12 space-y-8">
        {/* Hero Stats */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <HeroStats stats={statsData?.network || null} isLoading={isLoading} />
        </motion.section>

        {/* Performance Gauges */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <PerformanceGauge stats={statsData?.network || null} isLoading={isLoading} />
        </motion.section>

        {/* Operator Tools & Network Pulse */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <OperatorTools nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <NetworkPulse nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <LiveActivity nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* City Map - Real GeoIP Locations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <CityMap nodes={nodesData?.nodes || []} isLoading={isLoading} />
        </motion.div>

        {/* Node Activity Timeline - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <NodeTimeline nodes={nodesData?.nodes || []} isLoading={isLoading} />
        </motion.div>

        {/* Network Topology & Live Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <NetworkMap nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <VersionCompliance nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <StatusChart
              data={statsData?.statusDistribution || []}
              isLoading={isLoading}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <VersionDistribution
              data={statsData?.versionDistribution || []}
              isLoading={isLoading}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <TopNodes nodes={statsData?.topNodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Storage Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <StorageChart nodes={nodesData?.nodes || []} isLoading={isLoading} />
        </motion.div>

        {/* Network 3D Topology - Full Width Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Network3D nodes={nodesData?.nodes || []} isLoading={isLoading} />
        </motion.div>

        {/* 3D Visualizations Row - Data Flow & Storage Capacity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <DataFlowVisualization nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <StorageCapacity3D nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Uptime Row - 3D Distribution & Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <UptimeDistribution3D nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <UptimeLeaderboard nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Health & Storage Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <StorageTreemap nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <HealthDistribution nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Fibonacci Health Spiral - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <FibonacciHealth3D nodes={nodesData?.nodes || []} isLoading={isLoading} />
        </motion.div>

        {/* Galaxy & DNA Helix Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <ParticleGalaxy3D nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <VersionHelix3D nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Storage Distribution - Interactive Bubble Chart */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <BubbleChart nodes={nodesData?.nodes || []} isLoading={isLoading} fullSection />
        </motion.section>

        {/* Network Health Timeline & Regional Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <NetworkHealthChart stats={statsData?.network || null} isLoading={isLoading} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <RegionalDistribution nodes={nodesData?.nodes || []} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Network Health Summary */}
        {statsData?.healthSummary && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card
              className={`border-l-4 overflow-hidden ${
                statsData.healthSummary.status === 'healthy'
                  ? 'border-l-green-500'
                  : statsData.healthSummary.status === 'warning'
                    ? 'border-l-yellow-500'
                    : 'border-l-red-500'
              }`}
            >
              <CardContent className="py-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <motion.div
                      className={`h-14 w-14 rounded-2xl flex items-center justify-center ${
                        statsData.healthSummary.status === 'healthy'
                          ? 'bg-gradient-to-br from-green-500 to-emerald-500'
                          : statsData.healthSummary.status === 'warning'
                            ? 'bg-gradient-to-br from-yellow-500 to-amber-500'
                            : 'bg-gradient-to-br from-red-500 to-rose-500'
                      }`}
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                    >
                      <Zap className="h-7 w-7 text-white" />
                    </motion.div>
                    <div>
                      <p className="text-xl font-bold capitalize">
                        Network Status: {statsData.healthSummary.status}
                      </p>
                      <p className="text-muted-foreground">
                        {statsData.healthSummary.message}
                      </p>
                    </div>
                  </div>

                  {statsData.needsAttention && (
                    <div className="flex items-center gap-6">
                      {statsData.needsAttention.outdatedCount > 0 && (
                        <div className="text-center">
                          <p className="text-2xl font-bold text-yellow-500">
                            {statsData.needsAttention.outdatedCount}
                          </p>
                          <p className="text-xs text-muted-foreground">Outdated</p>
                        </div>
                      )}
                      {statsData.needsAttention.lowHealthCount > 0 && (
                        <div className="text-center">
                          <p className="text-2xl font-bold text-red-500">
                            {statsData.needsAttention.lowHealthCount}
                          </p>
                          <p className="text-xs text-muted-foreground">Low Health</p>
                        </div>
                      )}
                      {statsData.needsAttention.highStorageCount > 0 && (
                        <div className="text-center">
                          <p className="text-2xl font-bold text-orange-500">
                            {statsData.needsAttention.highStorageCount}
                          </p>
                          <p className="text-xs text-muted-foreground">High Storage</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.section>
        )}

        {/* Quick Actions - Neobrutalism */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Link href="/nodes">
            <motion.div
              whileHover={{ y: -8, scale: 1.02, boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
              whileTap={{ y: -4, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="cursor-pointer h-full"
            >
              <Card className="bg-xandeum-orange h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <motion.div 
                      className="p-4 bg-black border-3 border-white shadow-brutal"
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Server className="h-8 w-8 text-white" />
                    </motion.div>
                    <div className="flex-1">
                      <h3 className="text-xl font-black uppercase mb-2 text-black">View All Nodes</h3>
                      <p className="text-sm font-bold text-black/70 mb-4">
                        Browse the complete list with filtering and search
                      </p>
                      <motion.span 
                        className="text-black text-sm font-black uppercase flex items-center"
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        Explore nodes
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </motion.span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <Link href="/compare">
            <motion.div
              whileHover={{ y: -8, scale: 1.02, boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
              whileTap={{ y: -4, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="cursor-pointer h-full"
            >
              <Card className="bg-xandeum-purple h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <motion.div 
                      className="p-4 bg-black border-3 border-white shadow-brutal"
                      whileHover={{ rotate: -5, scale: 1.1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Activity className="h-8 w-8 text-white" />
                    </motion.div>
                    <div className="flex-1">
                      <h3 className="text-xl font-black uppercase mb-2 text-white">Compare Nodes</h3>
                      <p className="text-sm font-bold text-white/80 mb-4">
                        Compare performance metrics side by side
                      </p>
                      <motion.span 
                        className="text-white text-sm font-black uppercase flex items-center"
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        Start comparing
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </motion.span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <a
            href="https://docs.xandeum.network"
            target="_blank"
            rel="noopener noreferrer"
          >
            <motion.div
              whileHover={{ y: -8, scale: 1.02, boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
              whileTap={{ y: -4, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="cursor-pointer h-full"
            >
              <Card className="bg-green-400 h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <motion.div 
                      className="p-4 bg-black border-3 border-white shadow-brutal"
                      whileHover={{ rotate: [0, 10, -10, 0], scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Zap className="h-8 w-8 text-yellow-300" />
                    </motion.div>
                    <div className="flex-1">
                      <h3 className="text-xl font-black uppercase mb-2 text-black">Documentation</h3>
                      <p className="text-sm font-bold text-black/70 mb-4">
                        Learn about pNodes and pRPC setup
                      </p>
                      <motion.span 
                        className="text-black text-sm font-black uppercase flex items-center"
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        Read docs
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </motion.span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </a>
        </motion.section>
      </div>
    </div>
  );
}
