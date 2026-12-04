import { lazy, Suspense, useRef, useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { bgCategory1, bgCategory2 } from '../../Utility/ImagesPlace';

const Hero = lazy(() => import('./Hero'));
const Quote = lazy(() => import('./Quote'));
const RecommendedItems = lazy(() => import('./RecommendedItems'));
const Services = lazy(() => import('./Services'));
const Suppliers = lazy(() => import('./Suppliers'));
const ProductSection = lazy(() => import('../../Store/ProductSection'));

const SectionLoader = () => (
  <div className="d-flex justify-content-center align-items-center py-5">
    <Spinner animation="border" variant="danger" />
  </div>
);

const useIntersectionObserver = (options = {}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.1, rootMargin: '100px', ...options });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
};

const LazySection = ({ children, preloadDistance = 2 }) => {
  const [ref, isVisible] = useIntersectionObserver({ rootMargin: `${preloadDistance * 100}px` });

  return (
    <div ref={ref}>
      {isVisible ? children : <SectionLoader />}
    </div>
  );
};

const HomePage = () => {
  return (
    <>
      <Suspense fallback={<SectionLoader />}>
        <Hero />
      </Suspense>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <ProductSection
            title="Deals and offers"
            limit={5}
            hasTimer={true}
            selectView='deal'
            page={3}
          />
        </Suspense>
      </LazySection>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <ProductSection
            title="Electronics and devices"
            limit={10}
            hasTimer={false}
            bannerImg={bgCategory1}
            selectView='horizontal'
            page={1}
          />
        </Suspense>
      </LazySection>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <ProductSection
            title="Consumer electronics and gadgets"
            limit={10}
            hasTimer={false}
            bannerImg={bgCategory2}
            selectView='horizontal'
            page={2}
          />
        </Suspense>
      </LazySection>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <Quote />
        </Suspense>
      </LazySection>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <RecommendedItems page={2} />
        </Suspense>
      </LazySection>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <Services />
        </Suspense>
      </LazySection>
      <LazySection preloadDistance={1}>
        <Suspense fallback={<SectionLoader />}>
          <Suppliers />
        </Suspense>
      </LazySection>
    </>
  );
};

export default HomePage;