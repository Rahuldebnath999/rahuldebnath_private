import { forwardRef } from 'react';

interface LetterSectionProps {
  visible: boolean;
}

export const LetterSection = forwardRef<HTMLElement, LetterSectionProps>(
  function LetterSection({ visible }, ref) {
    return (
      <section className="letter-section" aria-label="A letter for you">
        <article
          ref={ref}
          className={`letter-card ${visible ? 'is-visible' : ''}`}
        >
          <span className="letter-corner-glow" aria-hidden="true" />
          <p className="letter-salutation">My Babee</p>

          <div className="letter-body">
            <p>
              First of all, I&apos;m truly sorry. I&apos;m sorry for all the mistakes
              I&apos;ve made, for the times I&apos;ve behaved badly, for the moments
              when my words or actions might have hurt you, and for all the times I
              failed to make you feel the love you deserve.
            </p>
            <p>
              I know that sometimes I don&apos;t behave the way I should. Sometimes I
              let my emotions take over, sometimes I say or do things without thinking,
              and sometimes I fail to express what&apos;s actually in my heart. But
              please believe me when I say that none of it changes how deeply I love
              you. You deserve patience, kindness, understanding, and a love that makes
              you feel safe and special, and I want to become someone who gives you all
              of that.
            </p>
            <p>
              I don&apos;t want to be someone who only says beautiful things. I want my
              actions to show you how much you mean to me. I want to adore you like my
              little baby, take care of you, pamper you, make you smile over the
              smallest things, listen to your endless talks, comfort you when
              you&apos;re sad, and stand beside you when life gets difficult. I want to
              celebrate your happiness as if it&apos;s my own and hold your hand
              through every little struggle.
            </p>
            <p>
              You mean so much more to me than I can ever put into words. You&apos;re
              not just someone I love; you&apos;re someone I want to share my little
              moments, my dreams, my happiness, my future, and my entire life with. I
              want you to feel cherished, appreciated, respected, and loved every
              single day. I never want you to question whether you matter to me,
              because you truly mean the world to me.
            </p>
            <p>
              I&apos;m not perfect, and I know love isn&apos;t about being perfect
              either. It&apos;s about understanding each other, accepting mistakes,
              learning, forgiving, and choosing to grow together. I want to work on
              myself, correct the things I do wrong, and become a better person, not
              just for you but for the beautiful relationship I dream of having with
              you.
            </p>
            <p>
              I want you to stay in my heart forever. Actually, I don&apos;t just want
              you in my heart; I want to build a lifetime with you. I want to make you
              mine forever, not by holding you back, but by loving you in a way that
              makes you feel that you have found your home in me.
            </p>
            <p>
              I want countless mornings, silly arguments, random kisses, warm hugs,
              little surprises, long conversations, and beautiful memories with you. I
              want to grow old with you and still look at you with the same love and
              admiration that I have for you today.
            </p>
            <p>
              I&apos;m sorry for the times I made things difficult when all I ever
              wanted was to make you happy. I cannot change yesterday, but I can
              promise to put genuine effort into making tomorrow better.
            </p>
            <p>
              Please never forget that you are precious to me. I love you more than
              words can explain, and if there&apos;s one thing I want to keep doing for
              the rest of my life, it&apos;s loving you, choosing you, and making you
              feel like the most adored girl in this world.
            </p>
            <p className="letter-final-line">
              I&apos;m sorry, my babe. And I love you. More than you know. More than I
              can ever express. ❤️
            </p>
          </div>

          <p className="letter-closing">
            <strong className="letter-signature">Forever your bauna</strong>
          </p>
        </article>
      </section>
    );
  }
);
