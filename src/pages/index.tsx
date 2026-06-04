import Layout from '@theme/Layout';
import HomePage from '../components/home/HomePage';

export default function IndexPage(): JSX.Element {
  return (
    <Layout
      title="首页"
      description="CloudOps Hub 云原生技术文档与实践，专注云原生、中间件与 DevOps 技术分享。">
      <HomePage />
    </Layout>
  );
}
