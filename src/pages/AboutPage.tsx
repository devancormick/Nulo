import React from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { Leaf, Microscope, Heart, ChefHat } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-slate-900">Real food. Real love.</h1>
        <p className="mt-5 text-lg text-slate-700 leading-relaxed">Nulo was born from a simple belief: pets deserve real food, made with the same care we give to ourselves. Today, 50,000+ pet parents trust us to feed their best friends.</p>

        <div className="grid md:grid-cols-2 gap-5 my-12">
          {[
            { i: ChefHat, t: 'Slow-cooked with care', d: 'Every recipe is gently cooked to preserve flavour and nutrition.' },
            { i: Microscope, t: 'Vet-formulated', d: 'Designed by veterinary nutritionists — balanced for every breed, age and need.' },
            { i: Leaf, t: 'Human-grade ingredients', d: 'No fillers, no artificial preservatives. If we wouldn\'t eat it, neither should they.' },
            { i: Heart, t: 'Made with love', d: 'We treat your pets like our own — because we have ours, too.' },
          ].map((b, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200">
              <b.i className="w-8 h-8 text-blue-600" />
              <h3 className="font-semibold text-slate-900 mt-4">{b.t}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>

        <Link to="/build-plan" className="inline-flex px-7 py-4 bg-blue-600 text-white font-semibold rounded-full">Build my pet's plan</Link>
      </div>
      <Footer />
    </div>
  );
};

export default AboutPage;
