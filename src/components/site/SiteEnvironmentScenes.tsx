'use client';

import { EnvLights, StageAnchor, type EnvQuality } from './site-environment-runtime';
import { SITE_ENVIRONMENT_META, type SiteEnvironmentScene as SceneKey } from './site-environment-types';
import { ProjectsEnvironmentScene, ServicesEnvironmentScene } from './SiteEnvironmentScenesA';
import { ProcessEnvironmentScene, TeamEnvironmentScene } from './SiteEnvironmentScenesB';
import { AboutEnvironmentScene, InsightsEnvironmentScene } from './SiteEnvironmentScenesC';
import { ContactEnvironmentScene, PrivacyEnvironmentScene } from './SiteEnvironmentScenesD';
import { CookiesEnvironmentScene, TermsEnvironmentScene } from './SiteEnvironmentScenesE';
import { DataRequestsEnvironmentScene, ServiceDetailEnvironmentScene } from './SiteEnvironmentScenesF';
import { ProjectDetailEnvironmentScene, TeamProfileEnvironmentScene } from './SiteEnvironmentScenesG';
import { ArticleEnvironmentScene, NotFoundEnvironmentScene, ProfileEnvironmentScene } from './SiteEnvironmentScenesH';

function SceneBody({ scene, quality }: { scene: SceneKey; quality: EnvQuality }) {
  switch (scene) {
    case 'services':
      return <ServicesEnvironmentScene quality={quality} />;
    case 'projects':
      return <ProjectsEnvironmentScene quality={quality} />;
    case 'team':
      return <TeamEnvironmentScene quality={quality} />;
    case 'process':
      return <ProcessEnvironmentScene quality={quality} />;
    case 'about':
      return <AboutEnvironmentScene quality={quality} />;
    case 'insights':
      return <InsightsEnvironmentScene quality={quality} />;
    case 'contact':
      return <ContactEnvironmentScene quality={quality} />;
    case 'privacy':
      return <PrivacyEnvironmentScene quality={quality} />;
    case 'terms':
      return <TermsEnvironmentScene quality={quality} />;
    case 'cookies':
      return <CookiesEnvironmentScene quality={quality} />;
    case 'data-requests':
      return <DataRequestsEnvironmentScene quality={quality} />;
    case 'service-detail':
      return <ServiceDetailEnvironmentScene quality={quality} />;
    case 'project-detail':
      return <ProjectDetailEnvironmentScene quality={quality} />;
    case 'team-profile':
      return <TeamProfileEnvironmentScene quality={quality} />;
    case 'article':
      return <ArticleEnvironmentScene quality={quality} />;
    case 'profile':
      return <ProfileEnvironmentScene quality={quality} />;
    case 'not-found':
    default:
      return <NotFoundEnvironmentScene quality={quality} />;
  }
}

export function SiteEnvironmentScene({ scene, quality }: { scene: SceneKey; quality: EnvQuality }) {
  const meta = SITE_ENVIRONMENT_META[scene];
  return (
    <>
      <EnvLights accent={meta.accent} accent2={meta.accent2} quality={quality} />
      <StageAnchor anchor={meta.anchor}>
        <SceneBody scene={scene} quality={quality} />
      </StageAnchor>
    </>
  );
}
