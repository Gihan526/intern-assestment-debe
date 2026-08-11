import { RescheduleWidget } from "@/components/RescheduleWidget";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Debe Learning · Parent portal</p>
        <h1>Upcoming sessions</h1>
        <p className={styles.subheading}>
          The next 3 tutoring sessions for your child. Need a different time?
          Request a reschedule and we&apos;ll confirm it with the teacher.
        </p>
      </header>

      <RescheduleWidget />
    </main>
  );
}
