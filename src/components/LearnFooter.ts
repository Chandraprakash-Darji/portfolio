import type { Html } from '@effect/ui/html';

export const LearnFooter = <M>(h: Html.H<M>) =>
  h.div
    .class('js-guide js-footer-content')
    .children(
      h.div
        .class('js-book-footer')
        .children(
          h.div.children(
            h.a
              .class('js-brand')
              .attr('href', '/learn/javascript')
              .children('[js] recap'),
            h.p.children('JavaScript, one idea at a time.'),
          ),
          h.div.children(
            h.p.children('read'),
            h.a.attr('href', '/learn/javascript').children('the guide'),
            h.a.attr('href', '/learn/javascript#chapters').children('chapters'),
            h.a.attr('href', '/learn/javascript#glossary').children('glossary'),
          ),
          h.div.children(
            h.p.children('explore'),
            h.a
              .attr('href', '/learn/javascript#further-reading')
              .children('further reading'),
            h.a.attr('href', '/projects').children('projects'),
            h.a.attr('href', '/writing').children('writing'),
          ),
        ),
    );
