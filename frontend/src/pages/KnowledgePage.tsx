import { useParams, Link } from 'react-router-dom'
import KnowledgeTutor from '../components/KnowledgeTutor'
import { motion } from 'framer-motion'
import { getKnowledgePointById, getCategoryById } from '../data/knowledge'
import { ChevronRight, ArrowLeft } from 'lucide-react'

// 导入模拟组件
import EarthRotationSimulation from '../components/simulations/EarthRotationSimulation'
import EarthRevolutionSimulation from '../components/simulations/EarthRevolutionSimulation'
import DayNightSimulation from '../components/simulations/DayNightSimulation'
import SeasonsSimulation from '../components/simulations/SeasonsSimulation'
import AtmosphereStructureSimulation from '../components/simulations/AtmosphereStructureSimulation'
import HeatBalanceSimulation from '../components/simulations/HeatBalanceSimulation'
import AtmosphericCirculationSimulation from '../components/simulations/AtmosphericCirculationSimulation'
import WeatherSystemsSimulation from '../components/simulations/WeatherSystemsSimulation'
import ClimateTypesSimulation from '../components/simulations/ClimateTypesSimulation'
import WaterCycleSimulation from '../components/simulations/WaterCycleSimulation'
import OceanCurrentsSimulation from '../components/simulations/OceanCurrentsSimulation'
import RiverFeaturesSimulation from '../components/simulations/RiverFeaturesSimulation'
import InternalForcesSimulation from '../components/simulations/InternalForcesSimulation'
import PlateTectonicsSimulation from '../components/simulations/PlateTectonicsSimulation'
import ExternalForcesSimulation from '../components/simulations/ExternalForcesSimulation'
import RiverLandformsSimulation from '../components/simulations/RiverLandformsSimulation'
import WindLandformsSimulation from '../components/simulations/WindLandformsSimulation'
import KarstLandformsSimulation from '../components/simulations/KarstLandformsSimulation'
import PopulationGrowthSimulation from '../components/simulations/PopulationGrowthSimulation'
import PopulationMigrationSimulation from '../components/simulations/PopulationMigrationSimulation'
import PopulationDistributionSimulation from '../components/simulations/PopulationDistributionSimulation'
import UrbanStructureSimulation from '../components/simulations/UrbanStructureSimulation'
import UrbanizationProcessSimulation from '../components/simulations/UrbanizationProcessSimulation'
import AgricultureLocationSimulation from '../components/simulations/AgricultureLocationSimulation'
import IndustryLocationSimulation from '../components/simulations/IndustryLocationSimulation'
import TransportModesSimulation from '../components/simulations/TransportModesSimulation'
import DefaultSimulation from '../components/simulations/DefaultSimulation'

const simulationMap: Record<string, React.ComponentType> = {
  // 宇宙中的地球
  'earth-rotation': EarthRotationSimulation,
  'earth-revolution': EarthRevolutionSimulation,
  'day-night': DayNightSimulation,
  'seasons': SeasonsSimulation,
  // 大气
  'atmosphere-structure': AtmosphereStructureSimulation,
  'heat-balance': HeatBalanceSimulation,
  'atmospheric-circulation': AtmosphericCirculationSimulation,
  'weather-systems': WeatherSystemsSimulation,
  'climate-types': ClimateTypesSimulation,
  // 水
  'water-cycle': WaterCycleSimulation,
  'ocean-currents': OceanCurrentsSimulation,
  'river-features': RiverFeaturesSimulation,
  // 地表形态
  'internal-forces': InternalForcesSimulation,
  'plate-tectonics': PlateTectonicsSimulation,
  'external-forces': ExternalForcesSimulation,
  'river-landforms': RiverLandformsSimulation,
  'wind-landforms': WindLandformsSimulation,
  'karst-landforms': KarstLandformsSimulation,
  // 人口
  'population-growth': PopulationGrowthSimulation,
  'population-migration': PopulationMigrationSimulation,
  'population-distribution': PopulationDistributionSimulation,
  // 城市
  'urban-structure': UrbanStructureSimulation,
  'urbanization-process': UrbanizationProcessSimulation,
  'urban-planning': UrbanStructureSimulation,
  // 农业
  'agriculture-location': AgricultureLocationSimulation,
  'agriculture-types': AgricultureLocationSimulation,
  // 工业
  'industry-location': IndustryLocationSimulation,
  'industry-transfer': IndustryLocationSimulation,
  // 交通
  'transport-modes': TransportModesSimulation,
  'transport-layout': TransportModesSimulation,
  // 选修内容复用
  'solar-altitude': SeasonsSimulation,
  'day-length': DayNightSimulation,
  'pressure-systems': WeatherSystemsSimulation,
  'monsoon': AtmosphericCirculationSimulation,
  'groundwater': WaterCycleSimulation,
  'lake-wetland': RiverFeaturesSimulation,
  'regional-characteristics': PopulationDistributionSimulation,
  'regional-strategy': UrbanizationProcessSimulation,
  'resource-distribution': IndustryLocationSimulation,
  'environmental-issues': ClimateTypesSimulation,
  'energy-security': IndustryLocationSimulation,
  'food-security': AgricultureLocationSimulation,
  'biodiversity': ClimateTypesSimulation,
  'climate-change': HeatBalanceSimulation,
}

export default function KnowledgePage() {
  const { knowledgeId } = useParams<{ knowledgeId: string }>()
  const point = getKnowledgePointById(knowledgeId || '')
  const category = point ? getCategoryById(point.category) : null

  if (!point) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
            未找到该知识点
          </h1>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={20} />
            返回首页
          </Link>
        </div>
      </div>
    )
  }

  const SimulationComponent = simulationMap[point.id] || DefaultSimulation

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-8 flex-wrap">
          <Link to="/" className="hover:text-[var(--text-primary)]">首页</Link>
          <ChevronRight size={16} />
          {category && (
            <>
              <Link to={`/category/${category.id}`} className="hover:text-[var(--text-primary)]">
                {category.name}
              </Link>
              <ChevronRight size={16} />
            </>
          )}
          <span className="text-[var(--text-primary)]">{point.title}</span>
        </nav>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4">
            {point.title}
          </h1>
          <p className="text-lg text-[var(--text-secondary)] mb-4">
            {point.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {point.keywords.map(keyword => (
              <span
                key={keyword}
                className="px-3 py-1 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm text-[var(--text-secondary)]"
              >
                {keyword}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Simulation Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden">
            <div className="p-4 border-b border-[var(--border-color)]">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                交互式演示
              </h2>
            </div>
            <div className="p-4 sm:p-6">
              <SimulationComponent />
            </div>
          </div>
        </motion.div>

        <KnowledgeTutor key={point.id} point={point} />
      </div>
    </div>
  )
}
