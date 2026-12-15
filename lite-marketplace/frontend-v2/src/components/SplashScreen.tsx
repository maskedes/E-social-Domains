import React from 'react';
import styles from './SplashScreen.module.css';

interface SplashScreenProps {
  /** true once boot work is done: the splash fades out before unmounting */
  leaving?: boolean;
}

/**
 * Full-screen boot splash: the E-Domains colour mark centred on the same
 * light gradient as the app, with a soft scale-in and a thin progress line.
 * Shown while Firebase restores the auth session on first load.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ leaving = false }) => (
  <div className={`${styles.splash} ${leaving ? styles.leaving : ''}`} role="status" aria-label="Loading E-Domains">
    <img src="/logo-colour.svg" alt="E-Domains" className={styles.logo} />
    <div className={styles.track} aria-hidden="true">
      <span className={styles.bar} />
    </div>
  </div>
);

export default SplashScreen;
