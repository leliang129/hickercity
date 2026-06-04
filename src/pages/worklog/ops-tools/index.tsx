import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';

const target = '/worklog/ops-tools/nvm/';

export default function OpsToolsRedirectPage(): JSX.Element {
  return (
    <Layout title="跳转到运维工具" description="跳转到运维工具文档">
      <Head>
        <meta httpEquiv="refresh" content={`0;url=${target}`} />
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={target} />
      </Head>
      <main style={{padding: '4rem 1.5rem', textAlign: 'center'}}>
        <p>
          正在跳转到 <a href={target}>运维工具</a>...
        </p>
      </main>
    </Layout>
  );
}
