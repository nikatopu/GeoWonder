import { ArticleForm } from "../../../components/organisms/ArticleForm";
import styles from "../articles/Articles.module.scss";

export default function NewArticlePage() {
  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>New Article</h1>
      </div>
      <ArticleForm />
    </div>
  );
}
