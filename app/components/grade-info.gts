import Component from '@glimmer/component';
import { concat } from '@ember/helper';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import { explainGrade } from '../events/grades.ts';

import type IntlService from 'ember-intl/services/intl';

interface Signature {
  Args: { grade: string };
}

/** "S/WS*" and, under it, what that means: ski tour, moderately difficult. */
export default class GradeInfo extends Component<Signature> {
  @service declare intl: IntlService;

  /** Not the ones that only say their own name ("Ausbildung - Ausbildung"). */
  get parts() {
    return explainGrade(this.args.grade).filter(
      (part) =>
        this.intl.t(`grade.${part.key}`).toLowerCase() !==
        part.code.toLowerCase(),
    );
  }

  get hasStar() {
    return this.args.grade.includes('*');
  }

  <template>
    <span class="font-mono font-semibold">{{@grade}}</span>
    {{#if this.parts.length}}
      <ul class="mt-1 flex flex-col gap-0.5 text-stone-600 dark:text-stone-400">
        {{#each this.parts as |part|}}
          <li>
            <span class="font-mono text-stone-800 dark:text-stone-200">
              {{part.code}}</span>
            –
            {{t (concat "grade." part.key)}}
          </li>
        {{/each}}
        {{#if this.hasStar}}
          <li><span class="font-mono">*</span> – {{t "grade.star"}}</li>
        {{/if}}
      </ul>
    {{/if}}
  </template>
}
