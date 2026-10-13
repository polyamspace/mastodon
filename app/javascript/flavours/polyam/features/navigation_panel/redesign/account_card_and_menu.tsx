import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import {
  DotsThreeIcon,
  UserIcon,
  GearIcon,
  CirclesFourIcon,
  HeartIcon,
  UsersThreeIcon,
  ProhibitIcon,
  SignOutIcon,
  BellSlashIcon,
  HandWavingIcon,
} from '@phosphor-icons/react';

import { openModal } from '@/flavours/polyam/actions/modal';
import { Account } from '@/flavours/polyam/components/account';
import { IconButton } from '@/flavours/polyam/components/button/redesign';
import {
  Menu,
  MenuItem,
  MenuItemDivider,
  MenuItemLink,
  MenuItemGroup,
  MenuList,
  MenuTrigger,
} from '@/flavours/polyam/components/menu';
import { useAccount } from '@/flavours/polyam/hooks/useAccount';
import { useIdentity } from '@/flavours/polyam/identity_context';
import { useAppDispatch } from '@/flavours/polyam/store';

import classes from './account_card_and_menu.module.scss';

export const NavigationAccountCardAndMenu: React.FC = () => {
  const dispatch = useAppDispatch();
  const { accountId } = useIdentity();
  const account = useAccount(accountId);

  const confirmLogout = useCallback(() => {
    dispatch(openModal({ modalType: 'CONFIRM_LOG_OUT', modalProps: {} }));
  }, [dispatch]);

  if (!accountId) {
    return null;
  }

  const accountBasePath = `/@${account?.acct}`;

  return (
    <div className={classes.root}>
      <Account
        id={accountId}
        minimal
        withBorder={false}
        withMenu={false}
        size={32}
      />
      <Menu type='navigation'>
        <MenuTrigger
          as={IconButton}
          icon={DotsThreeIcon}
          variant='ghost'
          size='sm'
        >
          <FormattedMessage id='tabs_bar.more' defaultMessage='More' />
        </MenuTrigger>
        <MenuList placement='top' offset={8} strategy='fixed' minWidth={220}>
          <MenuItemLink to={accountBasePath} icon={UserIcon}>
            <FormattedMessage
              id='navigation_bar.profile'
              defaultMessage='Profile'
            />
          </MenuItemLink>
          <MenuItemLink as='a' href='/settings/preferences' icon={GearIcon}>
            <FormattedMessage
              id='tabs_bar.settings'
              defaultMessage='Settings'
            />
          </MenuItemLink>

          <MenuItemDivider />

          <MenuItemLink
            to={`${accountBasePath}/collections`}
            icon={CirclesFourIcon}
          >
            <FormattedMessage
              id='navigation_bar.collections'
              defaultMessage='Collections'
            />
          </MenuItemLink>
          <MenuItemLink to='/favourites' icon={HeartIcon}>
            <FormattedMessage
              id='navigation_bar.liked_posts'
              defaultMessage='Liked posts'
            />
          </MenuItemLink>

          <MenuItemDivider />

          <MenuItemGroup
            label={
              <FormattedMessage
                id='navigation_bar.relationships'
                defaultMessage='Relationships'
              />
            }
          >
            <MenuItemLink
              to={`${accountBasePath}/followers`}
              icon={HandWavingIcon}
            >
              <FormattedMessage
                id='navigation_bar.followers'
                defaultMessage='Followers'
              />
            </MenuItemLink>

            <MenuItemLink
              to={`${accountBasePath}/following`}
              icon={UsersThreeIcon}
            >
              <FormattedMessage
                id='navigation_bar.following'
                defaultMessage='Following'
              />
            </MenuItemLink>

            <MenuItemLink to='/mutes' icon={BellSlashIcon}>
              <FormattedMessage
                id='navigation_bar.muted'
                defaultMessage='Muted'
              />
            </MenuItemLink>

            <MenuItemLink to='/blocks' icon={ProhibitIcon}>
              <FormattedMessage
                id='navigation_bar.blocked'
                defaultMessage='Blocked'
              />
            </MenuItemLink>
          </MenuItemGroup>

          <MenuItemDivider />

          <MenuItem onClick={confirmLogout} icon={SignOutIcon}>
            <FormattedMessage
              id='navigation_bar.sign_out'
              defaultMessage='Sign out'
            />
          </MenuItem>
        </MenuList>
      </Menu>
    </div>
  );
};
