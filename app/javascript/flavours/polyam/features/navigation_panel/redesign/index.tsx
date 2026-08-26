import { useCallback } from 'react';

import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import {
  PenNibIcon,
  HouseIcon,
  MagnifyingGlassIcon,
  BellIcon,
  BellRingingIcon,
  ChatCircleIcon,
  BookmarkSimpleIcon,
} from '@phosphor-icons/react';

import { Button } from '@/flavours/polyam/components/button/redesign';
import { useScrollSensor } from '@/flavours/polyam/hooks/useScrollSensor';
import { useIdentity } from '@/flavours/polyam/identity_context';
import { openNewComposer } from '@/flavours/polyam/reducers/slices/composer';
import { selectUnreadNotificationGroupsCount } from '@/flavours/polyam/selectors/notifications';
import { useAppDispatch, useAppSelector } from '@/flavours/polyam/store';

import { NavigationAccountCardAndMenu } from './account_card_and_menu';
import { NavigationFooterLinks } from './footer_links';
import { NavigationHeader } from './header';
import { NavigationLink } from './navigation_link';
import classes from './styles.module.scss';

const messages = defineMessages({
  main: {
    id: 'navigation_bar.main',
    defaultMessage: 'Main',
    description:
      'Label for the main navigation; should not contain the word "navigation".',
  },
});

export const RedesignNavigationPanel: React.FC<{ siteName?: string }> = ({
  siteName,
}) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const { signedIn } = useIdentity();
  const notificationsCount = useAppSelector(
    selectUnreadNotificationGroupsCount,
  );

  const openComposer = useCallback(() => {
    dispatch(openNewComposer({ type: 'post' }));
  }, [dispatch]);

  const { sensor: topSensor, isInViewport: isScrolledToTop } = useScrollSensor({
    placement: 'top',
    // Only show overlay fade after a bit of scrolling, as the nav header has
    // a bit of bottom spacing where the fade isn't needed yet
    tolerance: 36,
  });
  const { sensor: bottomSensor, isInViewport: isScrolledToBottom } =
    useScrollSensor({
      placement: 'bottom',
    });

  return (
    <nav
      className={classes.root}
      aria-label={intl.formatMessage(messages.main)}
    >
      {topSensor}
      <NavigationHeader siteName={siteName} isStuck={isScrolledToTop} />
      {signedIn && (
        <>
          <ul className={classes.list}>
            <li>
              <Button
                leadingIcon={PenNibIcon}
                onClick={openComposer}
                variant='solid'
                color='accent'
                size='md'
                className={classes.newPostButton}
              >
                <FormattedMessage
                  id='tabs_bar.publish'
                  defaultMessage='New Post'
                />
              </Button>
            </li>
            <NavigationLink to='/home' iconComponent={HouseIcon}>
              <FormattedMessage id='tabs_bar.home' defaultMessage='Home' />
            </NavigationLink>
            <NavigationLink to='/explore' iconComponent={MagnifyingGlassIcon}>
              <FormattedMessage
                id='tabs_bar.explore'
                defaultMessage='Explore'
              />
            </NavigationLink>
            <NavigationLink
              to='/notifications'
              iconComponent={
                notificationsCount > 0 ? BellRingingIcon : BellIcon
              }
              badgeCount={notificationsCount}
            >
              <FormattedMessage
                id='tabs_bar.notifications'
                defaultMessage='Notifications'
              />
            </NavigationLink>
            <NavigationLink to='/conversations' iconComponent={ChatCircleIcon}>
              <FormattedMessage
                id='tabs_bar.messages'
                defaultMessage='Messages'
              />
            </NavigationLink>
            <NavigationLink to='/bookmarks' iconComponent={BookmarkSimpleIcon}>
              <FormattedMessage id='tabs_bar.saved' defaultMessage='Saved' />
            </NavigationLink>
          </ul>
          <footer className={classes.footer} data-stuck={!isScrolledToBottom}>
            <NavigationAccountCardAndMenu />
            <NavigationFooterLinks siteName={siteName} />
          </footer>
        </>
      )}
      {bottomSensor}
    </nav>
  );
};
