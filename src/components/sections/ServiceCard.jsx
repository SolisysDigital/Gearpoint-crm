/**
 * components/sections/ServiceCard.jsx
 */
import { Link } from 'react-router-dom';
import './ServiceCard.css';

const ServiceCard = ({ icon: Icon, title, description, features, variant = 'green', index = 0, href }) => {
  const CardContent = (
    <>
      <div className="service-card__icon" aria-hidden="true">
        {Icon && <Icon size={32} strokeWidth={1.5} />}
      </div>
      <h3 className="service-card__title">{title}</h3>
      <p className="service-card__description">{description}</p>
      {features && features.length > 0 && (
        <ul className="service-card__list">
          {features.map((feature, i) => (
            <li key={i}>{feature}</li>
          ))}
        </ul>
      )}
    </>
  );

  if (href) {
    return (
      <Link 
        to={href} 
        className={`service-card service-card--${variant} animate-fade-up card-link`} 
        style={{ animationDelay: `${index * 150}ms`, textDecoration: 'none', color: 'inherit' }}
      >
        {CardContent}
      </Link>
    );
  }

  return (
    <div className={`service-card service-card--${variant} animate-fade-up`} style={{ animationDelay: `${index * 150}ms` }}>
      {CardContent}
    </div>
  );
};


export default ServiceCard;
