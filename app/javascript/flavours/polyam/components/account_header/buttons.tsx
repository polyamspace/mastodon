import { useCallback } from 'react';
import type { FC } from 'react';

import { defineMessages, useIntl } from 'react-intl';

import { useLocation } from 'react-router-dom';

import { BellIcon, BellSlashIcon } from '@phosphor-icons/react';

import NotificationsIcon from '@/awesome-icons/regular/bell.svg?react';
import NotificationsActiveIcon from '@/awesome-icons/solid/bell.svg?react';
import ShareIcon from '@/awesome-icons/solid/share-nodes.svg?react';
import { followAccount } from '@/flavours/polyam/actions/accounts';
import { useAccount } from '@/flavours/polyam/hooks/useAccount';
import { getAccountHidden } from '@/flavours/polyam/selectors/accounts';
import { useAppDispatch, useAppSelector } from '@/flavours/polyam/store';
import { isRedesignEnabled } from '@/flavours/polyam/utils/environment';

import { ToggleIconButton } from '../button/redesign';
import { CopyIconButton } from '../copy_button';
import { FollowButton } from '../follow_button';
import { IconButton as LegacyIconButton } from '../icon_button';

import { AccountMenu } from './menu';
import classes from './styles.module.scss';

const messages = defineMessages({
  enableNotifications: {
    id: 'account.enable_notifications',
    defaultMessage: 'Notify me when @{name} posts',
  },
  disableNotifications: {
    id: 'account.disable_notifications',
    defaultMessage: 'Stop notifying me when @{name} posts',
  },
  share: { id: 'account.share', defaultMessage: "Share @{name}'s profile" },
  copy: { id: 'account.copy', defaultMessage: 'Copy link to profile' },
});

interface AccountButtonsProps {
  accountId: string;
  className?: string;
  noShare?: boolean;
  forceMenu?: boolean;
}

export const AccountButtons: FC<AccountButtonsProps> = ({
  accountId,
  className,
  noShare,
  forceMenu,
}) => {
  const hidden = useAppSelector((state) => getAccountHidden(state, accountId));
  const me = useAppSelector((state) => state.meta.get('me') as string);

  return (
    <div className={className}>
      {!hidden && (
        <AccountButtonsOther accountId={accountId} noShare={noShare} />
      )}
      {(accountId !== me || forceMenu) && <AccountMenu accountId={accountId} />}
    </div>
  );
};

const AccountButtonsOther: FC<
  Pick<AccountButtonsProps, 'accountId' | 'noShare'>
> = ({ accountId, noShare }) => {
  const intl = useIntl();
  const account = useAccount(accountId);
  const relationship = useAppSelector((state) =>
    state.relationships.get(accountId),
  );

  const dispatch = useAppDispatch();
  const handleNotifyToggle = useCallback(() => {
    if (account) {
      // @ts-expect-error this action is not typed yet
      dispatch(followAccount(account.id, { notify: !relationship?.notifying }));
    }
  }, [dispatch, account, relationship]);
  const accountUrl = account?.url;
  const handleShare = useCallback(() => {
    if (accountUrl) {
      void navigator.share({
        url: accountUrl,
      });
    }
  }, [accountUrl]);
  const { state } = useLocation<{
    reference?: string;
  } | null>();
  const reference = state?.reference ?? 'profile';

  if (!account) {
    return null;
  }

  const isMovedAndUnfollowedAccount = account.moved && !relationship?.following;
  const isFollowing = relationship?.requested || relationship?.following;

  return (
    <>
      {!isMovedAndUnfollowedAccount && (
        <FollowButton
          accountId={accountId}
          className={classes.followButton}
          labelLength='long'
          reference={reference}
        />
      )}
      {isFollowing &&
        (isRedesignEnabled() ? (
          <ToggleIconButton
            size='sm'
            icon={relationship.notifying ? BellSlashIcon : BellIcon}
            active={relationship.notifying}
            onClick={handleNotifyToggle}
            title={intl.formatMessage(
              relationship.notifying
                ? messages.disableNotifications
                : messages.enableNotifications,
              { name: account.username },
            )}
          >
            {intl.formatMessage(messages.enableNotifications, {
              name: account.username,
            })}
          </ToggleIconButton>
        ) : (
          <LegacyIconButton
            icon={relationship.notifying ? 'bell' : 'bell-o'}
            iconComponent={
              relationship.notifying
                ? NotificationsActiveIcon
                : NotificationsIcon
            }
            active={relationship.notifying}
            title={intl.formatMessage(
              relationship.notifying
                ? messages.disableNotifications
                : messages.enableNotifications,
              { name: account.username },
            )}
            onClick={handleNotifyToggle}
          />
        ))}
      {!noShare &&
        ('share' in navigator ? (
          <LegacyIconButton
            className='optional'
            icon=''
            iconComponent={ShareIcon}
            title={intl.formatMessage(messages.share, {
              name: account.username,
            })}
            onClick={handleShare}
          />
        ) : (
          // @ts-expect-error -- Polyam: Disabled share button
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, no-constant-binary-expression
          null && (
            <CopyIconButton
              className='optional'
              title={intl.formatMessage(messages.copy)}
              value={account.url}
            />
          )
        ))}
    </>
  );
};
