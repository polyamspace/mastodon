/* eslint-disable jsx-a11y/no-autofocus */
import type React from 'react';
import { lazy, Suspense, useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import {
  ChatCircleIcon,
  NewspaperIcon,
  PenNibIcon,
} from '@phosphor-icons/react';

import { IconButton } from '@/flavours/polyam/components/button/redesign';
import { CircularProgress } from '@/flavours/polyam/components/circular_progress';
import {
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@/flavours/polyam/components/menu';
import { MenuCard } from '@/flavours/polyam/components/menu/card';
import { openNewComposer } from '@/flavours/polyam/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/flavours/polyam/store';
import { isRedesignEnabled } from '@/flavours/polyam/utils/environment';

import { ComposeFormHeader } from './header';
import classes from './trigger.module.scss';

const ComposeLazyForm = lazy(() =>
  import('./index').then(({ RedesignComposeForm }) => ({
    default: RedesignComposeForm,
  })),
);

export const ComposeRedesignButton: React.FC = () => {
  const displayState = useAppSelector((state) => state.composer.displayState);

  const dispatch = useAppDispatch();
  const handleComposerOpen: React.MouseEventHandler<HTMLButtonElement> =
    useCallback(
      (event) => {
        const {
          currentTarget: { name },
        } = event;
        if (name === 'post' || name === 'message') {
          dispatch(openNewComposer({ type: name }));
        }
      },
      [dispatch],
    );

  if (!isRedesignEnabled()) {
    return null;
  }

  if (displayState === 'minimized') {
    return (
      <MenuCard className={classes.composerMinimized} elevation={2}>
        <ComposeFormHeader />
      </MenuCard>
    );
  }

  if (displayState === 'showing') {
    return (
      <Suspense fallback={<CircularProgress strokeWidth={2} size={50} />}>
        <ComposeLazyForm autoFocus className={classes.composer} />
      </Suspense>
    );
  }

  return (
    <Menu>
      <MenuButton
        as={IconButton}
        icon={PenNibIcon}
        color='neutral'
        className={classes.button}
        size='lg'
      >
        <FormattedMessage
          id='compose.new'
          defaultMessage='Write a new post or messsage'
        />
      </MenuButton>

      <MenuList maxWidth={180} placement='top-end'>
        <MenuItem
          name='post'
          onClick={handleComposerOpen}
          leadingIcon={NewspaperIcon}
        >
          <FormattedMessage id='compose.new.post' defaultMessage='Post' />
        </MenuItem>

        <MenuItem
          name='message'
          onClick={handleComposerOpen}
          leadingIcon={ChatCircleIcon}
        >
          <FormattedMessage id='compose.new.message' defaultMessage='Message' />
        </MenuItem>
      </MenuList>
    </Menu>
  );
};
