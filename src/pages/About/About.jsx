import React from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Truck, 
  Users, 
  Heart, 
  Award, 
  Clock, 
  Star, 
  Target, 
  Smile,
  Package,
  Headphones
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

const About = () => {
    const navigate = useNavigate();
    
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const scaleUp = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section avec image de fond */}
      <div className="relative h-[500px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop" 
            alt="Le Castor Office" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40" />
        </div>
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl text-white"
          >
            <h1 className="text-5xl font-bold mb-6">Découvrez Le Castor</h1>
            <p className="text-xl text-gray-200 mb-8">
              Votre partenaire de confiance pour le shopping en ligne au Cameroun depuis 2024.
              Une histoire d'innovation, de qualité et de service client exceptionnel.
            </p>
            <div className="flex space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-white/20 backdrop-blur-md px-6 py-3 rounded-full"
              >
                <Star className="w-5 h-5" />
                <span>Plus de 1000+ clients satisfaits</span>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-white/20 backdrop-blur-md px-6 py-3 rounded-full"
              >
                <Target className="w-5 h-5" />
                <span>Livraison dans tout le Cameroun</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Notre Histoire avec Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Notre Histoire</h2>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Une aventure entrepreneuriale qui a commencé avec une vision simple : 
              révolutionner le e-commerce au Cameroun.
            </p>
          </div>

          <div className="relative">
            {/* Ligne verticale */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gradient-brown" />

            {/* Étapes */}
            <div className="space-y-12">
              <TimelineItem 
                year="2024"
                title="Lancement de Le Castor"
                description="Création de la plateforme avec une vision innovante du e-commerce au Cameroun."
                image="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070&auto=format&fit=crop"
                align="left"
              />
              <TimelineItem 
                year="2024"
                title="Expansion des Services"
                description="Introduction du service de livraison express et du système de paiement mobile."
                image="https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?q=80&w=2070&auto=format&fit=crop"
                align="right"
              />
              <TimelineItem 
                year="2024"
                title="Innovation Continue"
                description="Lancement de notre programme de fidélité et de notre application mobile."
                image="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop"
                align="left"
              />
            </div>
          </div>
        </motion.div>

        {/* Nos Valeurs avec design moderne */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Nos Valeurs</h2>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Des principes qui guident chacune de nos actions et décisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ValueCard
              icon={<Shield className="w-12 h-12 text-primary" />}
              title="Confiance"
              description="La confiance de nos clients est notre priorité absolue. Nous garantissons des produits authentiques et un service fiable."
              color="from-blue-500/20 to-blue-600/20"
            />
            <ValueCard
              icon={<Award className="w-12 h-12 text-primary" />}
              title="Qualité"
              description="Nous sélectionnons rigoureusement nos produits pour vous offrir le meilleur rapport qualité-prix."
              color="from-yellow-500/20 to-yellow-600/20"
            />
            <ValueCard
              icon={<Users className="w-12 h-12 text-primary" />}
              title="Service Client"
              description="Notre équipe dévouée est disponible 24/7 pour vous accompagner et répondre à toutes vos questions."
              color="from-green-500/20 to-green-600/20"
            />
          </div>
        </motion.section>

        {/* Notre Équipe */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Notre Équipe</h2>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Des professionnels passionnés qui travaillent chaque jour pour vous offrir la meilleure expérience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <TeamMember
              image="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=2074&auto=format&fit=crop"
              name="Thomas K."
              role="Fondateur & CEO"
            />
            <TeamMember
              image="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=2076&auto=format&fit=crop"
              name="Sarah M."
              role="Directrice Marketing"
            />
            <TeamMember
              image="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=2074&auto=format&fit=crop"
              name="David L."
              role="Responsable Logistique"
            />
            <TeamMember
              image="https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1961&auto=format&fit=crop"
              name="Marie A."
              role="Service Client"
            />
          </div>
        </motion.section>

        {/* Nos Chiffres */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-20"
        >
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <Statistic number="1000+" label="Clients Satisfaits" icon={<Smile className="w-8 h-8 text-primary" />} />
              <Statistic number="5000+" label="Produits" icon={<Package className="w-8 h-8 text-primary" />} />
              <Statistic number="24/7" label="Support Client" icon={<Headphones className="w-8 h-8 text-primary" />} />
              <Statistic number="100%" label="Sécurisé" icon={<Shield className="w-8 h-8 text-primary" />} />
            </div>
          </div>
        </motion.section>

        {/* Avis Clients */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="mb-20"
        >
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-3">
              Avis Clients
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ⭐
              </motion.span>
            </h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden sm:flex items-center gap-2 text-primary hover:text-secondary transition-colors font-medium"
              onClick={() => navigate('/avis')}
            >
              Tous les avis
              <FontAwesomeIcon icon={faArrowRight} />
            </motion.button>
          </div>
          
          {/* Grille de témoignages */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Sophie Dupont",
                avatar: "https://randomuser.me/api/portraits/women/12.jpg",
                rating: 5,
                product: "Smart TV OLED 55 pouces",
                text: "Livraison ultra rapide et produit conforme à la description. L'image est superbe et l'installation a été très facile. Je recommande vivement ce site !"
              },
              {
                name: "Thomas Martin",
                avatar: "https://randomuser.me/api/portraits/men/32.jpg",
                rating: 5,
                product: "Robot Culinaire Multifonction",
                text: "Excellent rapport qualité-prix. Le service client a été très réactif quand j'ai eu besoin d'aide pour choisir les accessoires. Très satisfait de mon achat."
              },
              {
                name: "Amina Koné",
                avatar: "https://randomuser.me/api/portraits/women/65.jpg",
                rating: 4,
                product: "Ordinateur Portable Ultra-fin",
                text: "Cet ordinateur dépasse mes attentes. Performance, design et autonomie au top. Seul petit bémol sur l'emballage un peu endommagé à l'arrivée."
              }
            ].map((review, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                className="bg-white rounded-lg p-6 shadow-md border border-gray-100"
              >
                <div className="flex items-center mb-4">
                  <img 
                    src={review.avatar} 
                    alt={review.name} 
                    className="w-14 h-14 rounded-full object-cover mr-4 border-2 border-primary" 
                  />
                  <div>
                    <h3 className="font-bold text-gray-800">{review.name}</h3>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <FontAwesomeIcon 
                          key={i} 
                          icon={faStar} 
                          className={i < review.rating ? "text-yellow-400" : "text-gray-300"} 
                          size="xs" 
                        />
                      ))}
                      <span className="ml-2 text-sm text-gray-500">Client vérifié</span>
                    </div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="text-sm text-gray-500 mb-1">Produit acheté:</div>
                  <div className="font-medium text-primary">{review.product}</div>
                </div>
                
                <p className="text-gray-600 italic mb-4">"{review.text}"</p>
                
                <div className="flex justify-between items-center">
                  <div className="text-xs text-gray-400">Il y a 2 semaines</div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="text-sm text-primary font-medium hover:underline"
                  >
                    Utile
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-8 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg p-6"
            >
              <div className="text-4xl font-bold text-center text-primary mb-2">4.8<span className="text-xl text-gray-500">/5</span></div>
              <div className="flex justify-center space-x-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <FontAwesomeIcon 
                    key={i} 
                    icon={faStar} 
                    className={i < 5 ? "text-yellow-400 text-xl" : "text-gray-300 text-xl"} 
                  />
                ))}
              </div>
              <p className="text-gray-600 text-center mb-4">Basé sur plus de 2 300 avis clients</p>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white px-8 py-3 rounded-full font-medium transition-colors duration-300 inline-flex items-center gap-2"
                onClick={() => navigate('/avis')}
              >
                <span>Lire tous les témoignages</span>
                <FontAwesomeIcon icon={faArrowRight} />
              </motion.button>
            </motion.div>
          </div>
        </motion.section>

        {/* Call to Action amélioré */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=2084&auto=format&fit=crop" 
              alt="Team" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/70" />
          </div>
          
          <div className="relative py-16 px-8 text-center text-white">
            <h2 className="text-4xl font-bold mb-6">
              Rejoignez l'aventure Le Castor
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Découvrez une nouvelle façon de faire votre shopping en ligne.
              Des milliers de produits vous attendent !
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-primary hover:bg-gray-100 px-8 py-3 rounded-full font-medium transition-all duration-300"
              onClick={() => navigate('/products')}
            >
              Découvrir nos produits
            </motion.button>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

// Composants réutilisables
const TimelineItem = ({ year, title, description, image, align }) => (
  <motion.div 
    initial={{ opacity: 0, x: align === 'left' ? -50 : 50 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    className={`flex items-center justify-center ${align === 'right' ? 'flex-row-reverse' : ''}`}
  >
    <div className="w-1/2 p-4">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <img src={image} alt={title} className="w-full h-48 object-cover" />
        <div className="p-6">
          <div className="text-primary font-bold mb-2">{year}</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
          <p className="text-gray-600">{description}</p>
        </div>
      </div>
    </div>
    <div className="w-4 h-4 bg-primary rounded-full relative z-10" />
    <div className="w-1/2 p-4" />
  </motion.div>
);

const ValueCard = ({ icon, title, description, color }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className={`bg-gradient-to-br ${color} p-8 rounded-xl backdrop-blur-md`}
  >
    <div className="bg-white/90 rounded-lg p-6">
      {icon}
      <h3 className="text-xl font-bold text-gray-800 mt-4 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  </motion.div>
);

const TeamMember = ({ image, name, role }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="bg-white rounded-xl shadow-lg overflow-hidden"
  >
    <div className="h-64 overflow-hidden">
      <img src={image} alt={name} className="w-full h-full object-cover" />
    </div>
    <div className="p-6 text-center">
      <h3 className="text-xl font-bold text-gray-800 mb-1">{name}</h3>
      <p className="text-gray-600">{role}</p>
    </div>
  </motion.div>
);

const Statistic = ({ number, label, icon }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="text-center"
  >
    <div className="flex justify-center mb-4">{icon}</div>
    <div className="text-3xl font-bold text-gray-800 mb-1">{number}</div>
    <div className="text-gray-600">{label}</div>
  </motion.div>
);

export default About; 