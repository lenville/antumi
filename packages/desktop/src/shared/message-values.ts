// Generated from locales/en.json by `pnpm --filter @antumi/desktop i18n:types`. Do not edit.
// Each message key with the values its text takes; a test fails when this is out of date.

// A tag in the text (<link>…</link>): tr() takes a function of that name for it. A marker, so
// this file stays free of React types (Electron main reads it too).
declare const tag: unique symbol
export type MessageTag = typeof tag

// A message that takes no values: passing one is an error too.
export type NoValues = Record<string, never>

// Rich text only tr() can show.
export type TaggedKey = "RoutineEditor.runsUnattendedInModeNothingRunsWhileThe" | "SchedulePicker.runsUnattendedInMode" | "ChatFind.failedToLoadEarlierMessages" | "RoutinesView.scheduledPermissions" | "RoutinesView.nothingRunsWhileTheComputerSleepsOnlyThe" | "SchedulesPanel.runASpecifiedTaskOrConversationOnceStarts" | "SchedulesPanel.keepComputerAwakeIsOffSchedulesWillNot" | "SourceInboxView.syncFailed_1794" | "SourceInboxView.importedAsTaskChooseItsProjectsNext" | "SquadLaunchDialog.recommended" | "TaskDetail.cancelledReopen" | "TaskDetail.cancelledBecauseReopen"

export interface MessageValues {
  "ModelRoutePicker.label": NoValues
  "ModelRoutePicker.agentLabel": NoValues
  "ModelRoutePicker.standard": NoValues
  "ModelRoutePicker.accountsAndProviders": NoValues
  "ProviderPicker.switch": NoValues
  "ProviderPicker.unavailable": NoValues
  "ProviderPicker.unavailableHint": NoValues
  "ProviderPicker.switchConfirm": NoValues
  "ProviderPicker.inherited": NoValues
  "ProviderPicker.provider": NoValues
  "ProviderPicker.ownAccount": NoValues
  "ProviderPicker.ownAccountDescription": { value1: unknown }
  "ProviderPicker.manage": NoValues
  "ProjectTrustDialog.skipOnce": NoValues
  "ProjectTrustDialog.runAfterCreatingAWorktree": NoValues
  "ProjectTrustDialog.runBeforeSubmittingForReview": NoValues
  "ProjectTrustDialog.runCommandsFromProjectConfiguration": NoValues
  "ProjectTrustDialog.filesCopiedToTheNewWorktree": NoValues
  "ProjectTrustDialog.commandsRunInYourLoginShellInsideThe": NoValues
  "ProjectTrustDialog.allowAndContinue": NoValues
  "Backdrop.title": NoValues
  "Backdrop.mode": NoValues
  "Backdrop.modeDescription": NoValues
  "Backdrop.modePreset": NoValues
  "Backdrop.modeImage": NoValues
  "Backdrop.preset": NoValues
  "Backdrop.presetDescription": NoValues
  "Backdrop.image": NoValues
  "Backdrop.desktopOnly": NoValues
  "Backdrop.uploadPrompt": NoValues
  "Backdrop.uploadHint": NoValues
  "Backdrop.dropReplaceHint": NoValues
  "Backdrop.replaceImage": NoValues
  "Backdrop.clearImage": NoValues
  "Backdrop.errorTooLarge": NoValues
  "Backdrop.errorUnsupportedFormat": NoValues
  "Backdrop.errorReadFailed": NoValues
  "Backdrop.errorClearFailed": NoValues
  "Backdrop.scope": NoValues
  "Backdrop.scopeDescription": NoValues
  "Backdrop.scopeFull": NoValues
  "Backdrop.scopeFrame": NoValues
  "Backdrop.opacity": NoValues
  "Backdrop.opacityDescription": NoValues
  "Backdrop.blur": NoValues
  "Backdrop.blurDescription": NoValues
  "Backdrop.surfaceOpacity": NoValues
  "Backdrop.surfaceOpacityDescription": NoValues
  "Backdrop.glassBlur": NoValues
  "Backdrop.glassBlurDescription": NoValues
  "Backdrop.fit": NoValues
  "Backdrop.fitDescription": NoValues
  "Backdrop.fitCover": NoValues
  "Backdrop.fitContain": NoValues
  "Backdrop.presetAurora": NoValues
  "Backdrop.presetSunset": NoValues
  "Backdrop.presetNebula": NoValues
  "Backdrop.presetForest": NoValues
  "Backdrop.originAurora": NoValues
  "Backdrop.originSunset": NoValues
  "Backdrop.originNebula": NoValues
  "Backdrop.originForest": NoValues
  "IntegrationHelp.sourceTitle": NoValues
  "IntegrationHelp.sourceDescription": NoValues
  "IntegrationHelp.agentTitle": NoValues
  "IntegrationHelp.agentDescription": NoValues
  "IntegrationHelp.sourceRequest": NoValues
  "IntegrationHelp.agentRequest": NoValues
  "IntegrationHelp.issue": NoValues
  "IntegrationHelp.developmentGuide": NoValues
  "IntegrationHelp.integrationGuide": NoValues
  "ProjectChoices.worktree": NoValues
  "ProjectChoices.copy": NoValues
  "ProjectChoices.detached": NoValues
  "ProjectChoices.source": { path: unknown }
  "ContactAuthor.createIssue": NoValues
  "ContactAuthor.title": NoValues
  "ContactAuthor.description": NoValues
  "ContactAuthor.preview": NoValues
  "ContactAuthor.reportHint": NoValues
  "ContactAuthor.copy": NoValues
  "ContactAuthor.copied": NoValues
  "ContactAuthor.copyFailed": NoValues
  "ContactAuthor.crashed": NoValues
  "ContactAuthor.reload": NoValues
  "StartReport.copy": NoValues
  "StartReport.hint": NoValues
  "AgentPermissions.modeUnset": NoValues
  "AgentPermissions.memoryDirect": NoValues
  "AgentPermissions.bypassAnswered": { mode: unknown }
  "AgentPermissions.developHint": NoValues
  "AgentPermissions.modeUnsetHint": NoValues
  "AgentPermissions.modeUnsetReadOnly": NoValues
  "AgentPermissions.modeHeldHint": NoValues
  "AgentPermissions.modeBypassHint": NoValues
  "AgentPermissions.modeBypassAnsweredHint": { agent: unknown; mode: unknown }
  "AgentPermissions.memoryConfirmHint": NoValues
  "AgentPermissions.memoryDirectHint": NoValues
  "AgentPermissions.memoryDirectSwitch": NoValues
  "AgentPermissions.confirmEverything": { name: unknown }
  "AgentPermissions.confirmMemory": NoValues
  "AgentPermissions.confirmMemoryOnly": { name: unknown }
  "AgentPermissions.unattendedDelegationOffHint": NoValues
  "AgentPermissions.unattendedDelegationOnHint": NoValues
  "AgentPermissions.channelsRunAllowed": NoValues
  "AgentPermissions.channelsRunUnset": NoValues
  "AgentPermissions.channelsRunWaits": { mode: unknown }
  "AgentPermissions.channelsRunReads": NoValues
  "RoutineEditor.pickRunner": NoValues
  "RoutineEditor.savedAgentOn": { agent: unknown }
  "RoutineEditor.readOnlyRun": NoValues
  "RoutineEditor.runnerGone": NoValues
  "RoutineEditor.runsReading": NoValues
  "RoutineEditor.runsWaiting": { name: unknown; mode: unknown }
  "RoutineEditor.sendInto": NoValues
  "RoutineEditor.intoNew": NoValues
  "RoutineEditor.intoHome": NoValues
  "RoutineEditor.intoNewHint": NoValues
  "RoutineEditor.intoHomeHint": { name: unknown }
  "RoutineEditor.intoHomeAllowed": NoValues
  "RoutineEditor.handoff": NoValues
  "RoutineEditor.handoffEnable": NoValues
  "RoutineEditor.handoffTarget": NoValues
  "RoutineEditor.handoffPickTarget": NoValues
  "RoutineEditor.handoffTeam": NoValues
  "RoutineEditor.handoffStart": NoValues
  "RoutineEditor.handoffStartNow": NoValues
  "RoutineEditor.handoffStartKeep": NoValues
  "RoutineEditor.handoffSquadNote": NoValues
  "RoutineEditor.handoffHeldNote": NoValues
  "RoutineEditor.handoffInstruction": NoValues
  "RoutineEditor.handoffInstructionHint": NoValues
  "RoutineEditor.handoffHint": NoValues
  "RoutineEditor.searchAgents": NoValues
  "RoutineEditor.noMatchingAgents": NoValues
  "RoutineEditor.searchHandoffTargets": NoValues
  "RoutineEditor.noMatchingHandoffTargets": NoValues
  "RoutineEditor.conversationMode": NoValues
  "RoutineEditor.newConversationEachRun": NoValues
  "RoutineEditor.reuseConversation": NoValues
  "RoutineEditor.pickAgentOnFirstRun": NoValues
  "RoutineEditor.daily": NoValues
  "RoutineEditor.weekdays": NoValues
  "RoutineEditor.weekly": NoValues
  "RoutineEditor.hourly": NoValues
  "RoutineEditor.cron": NoValues
  "RoutineEditor.cronExpression": NoValues
  "RoutineEditor.cronHint": NoValues
  "RoutineEditor.cronChecking": NoValues
  "RoutineEditor.cronUnavailable": NoValues
  "RoutineEditor.cronInvalid": NoValues
  "RoutineEditor.cronNextRuns": { zone: unknown }
  "RoutineEditor.manual": NoValues
  "RoutineEditor.editRoutine": NoValues
  "RoutineEditor.newRoutine": NoValues
  "RoutineEditor.name": { value1: unknown }
  "RoutineEditor.useTheFirstInstructionLineIfEmpty": NoValues
  "RoutineEditor.forExampleDailyCodeReview": NoValues
  "RoutineEditor.whatAgentShouldDoEachRun": NoValues
  "RoutineEditor.writeInstructionsAsInChatEachScheduledRun": NoValues
  "RoutineEditor.useAnAgentWithAvailableQuotaWhenDue": NoValues
  "RoutineEditor.useWhicheverAgentHasAvailableQuotaWhenDue": NoValues
  "RoutineEditor.when": NoValues
  "RoutineEditor.time": NoValues
  "RoutineEditor.weekday": NoValues
  "RoutineEditor.everyHours": { value1: unknown }
  "RoutineEditor.atMinute": { value1: unknown }
  "RoutineEditor.hourInterval": NoValues
  "RoutineEditor.triggerMinute": NoValues
  "RoutineEditor.minuteRange": NoValues
  "RoutineEditor.runsOnlyWhenYouClickRunNow": NoValues
  "RoutineEditor.chooseAWeekday": NoValues
  "RoutineEditor.next": { value1: unknown }
  "RoutineEditor.runsUnattendedInModeNothingRunsWhileThe": { value1: unknown; settings: string; link: MessageTag }
  "RoutineEditor.create": NoValues
  "routines.agentGone": NoValues
  "routines.skippedPreviousRunAwaiting": NoValues
  "routines.pausedByFailuresNotice": { count: unknown }
  "routines.tue": NoValues
  "routines.thu": NoValues
  "routines.sat": NoValues
  "routines.everyHours": { value1: number | string }
  "routines.hourlyAtMinute": { interval: unknown; minute: unknown }
  "routines.dailyAt": { value1: unknown }
  "routines.weekdaysAt": { value1: unknown }
  "routines.weeklyOnAt": { value1: unknown; value2: unknown }
  "routines.runsOnlyWhenStartedManually": NoValues
  "routines.noNextRun": NoValues
  "routines.catchUpOriginally": { value1: unknown }
  "routines.couldNotStart": { value1: unknown }
  "routines.skippedPreviousRunUnfinished": NoValues
  "routines.cancelled": { value1: unknown }
  "routines.completed": { at: unknown; late: unknown }
  "routines.failed": { value1: unknown; late: unknown }
  "routines.interrupted": { value1: unknown }
  "routines.interrupted_2626": NoValues
  "routines.awaitingYourAnswer": { late: unknown }
  "routines.startedRunning": { value1: unknown; late: unknown }
  "routines.done": NoValues
  "routines.failed_2630": { value1: unknown }
  "routines.interrupted_2631": NoValues
  "routines.routine": { value1: unknown }
  "labels.previousRunAwaitsYou": NoValues
  "labels.profileNotFound": NoValues
  "labels.profileArchivedForRoutine": NoValues
  "labels.profileCoordinator": NoValues
  "labels.profileReadOnly": NoValues
  "labels.profileManaged": NoValues
  "labels.routineHomeUnsupported": NoValues
  "labels.routineHomeReadOnly": NoValues
  "labels.chatCatalogExited": NoValues
  "labels.chatCatalogFailed": NoValues
  "labels.chatCatalogSpawnFailed": NoValues
  "labels.chatCatalogTimeout": NoValues
  "labels.chatCatalogEmpty": NoValues
  "labels.dshCatalogEmpty": NoValues
  "labels.dshCatalogNoApiKey": NoValues
  "labels.dshPnpmStoreMismatch": NoValues
  "labels.dshRuntimeInstallFailed": NoValues
  "labels.dshRuntimeMissing": NoValues
  "labels.skillSelectionInvalid": NoValues
  "labels.skillUpdateConfirmation": NoValues
  "labels.restoreRoutineConversation": NoValues
  "labels.theIssueIsStillBeingFetched": NoValues
  "labels.theIssueFetchWasCutOff": NoValues
  "labels.pending": NoValues
  "labels.notAssignedToAgentYet": NoValues
  "labels.agentIsExecuting": NoValues
  "labels.agentFinishedReviewTheResultThenAcceptRequest": NoValues
  "labels.resultAcceptedDependentTasksCanNowRun": NoValues
  "labels.cancelledCanBeReopened": NoValues
  "labels.notConfiguredOrNotSignedIn": NoValues
  "labels.invalidSettings": NoValues
  "labels.authenticationFailedAccountOrTokenIsInvalidOr": NoValues
  "labels.noPermissionToAccessTheseIssues": NoValues
  "labels.invalidFilterQuery": NoValues
  "labels.issueNotFoundItMayBeDeletedOr": NoValues
  "labels.cannotConnect": NoValues
  "labels.responseIsTooLargeAndWasRejected": NoValues
  "labels.signInCancelled": NoValues
  "labels.signInEndedAfterWaitingTooLong": NoValues
  "labels.squadIsDevelopingStopItOrWaitUntil": NoValues
  "labels.squadIsArchivedRestoreItOrChooseAnother": NoValues
  "labels.memberExecutionIsCoordinatedByTheSquadUse": NoValues
  "labels.onlyTheLeaderExecutingThisTaskCanAssign": NoValues
  "labels.noSquadRunToResumeStartSquadDevelopment": NoValues
  "labels.handleUnfinishedOrFailedWorkFirst": NoValues
  "labels.thisMemberCannotTakeThisAssignment": NoValues
  "labels.schedulingSquadTasksIsNotSupportedYet": NoValues
  "labels.thisMemberCanOnlyReadTheWorkspaceAssign": NoValues
  "labels.thisIssueHasAlreadyBeenImportedAsA": NoValues
  "labels.onlyPngJpegGifAndWebpImagesAre": NoValues
  "labels.imageDimensionsExceed40MillionPixelsOr16384": NoValues
  "labels.imageExceeds10mb": NoValues
  "labels.imageFileNoLongerExists": NoValues
  "labels.tooManySimultaneousImageUploadsTryAgainShortly": NoValues
  "labels.upTo20ImagesPerTask": NoValues
  "labels.invalidIssueKey": NoValues
  "labels.taskSourceNotFound": NoValues
  "labels.thisTaskWasNotImportedFromASource": NoValues
  "labels.aSignInIsAlreadyInProgressFor": NoValues
  "labels.signInHasEnded": NoValues
  "labels.thisQuestionHasExpiredSignInAgain": NoValues
  "labels.thisMoveIsUnavailableInTheCurrentState": NoValues
  "labels.onlyPendingTasksCanStartPreviouslyExecutedTasks": NoValues
  "labels.onlyTasksAwaitingReviewOrCompletedTasksCan": NoValues
  "labels.addAProjectFirst": NoValues
  "labels.chooseAnAgentFirst": NoValues
  "labels.projectPathDoesNotExist": NoValues
  "labels.projectPathMustBeAbsoluteIsSupported": NoValues
  "labels.everyDirectoryMustBeAGitRepositoryWhen": NoValues
  "labels.twoProjectPathsPointToTheSameGit": NoValues
  "labels.cannotChangeProjectsWhileExecuting": NoValues
  "labels.reopenTheCancelledTaskBeforeChangingProjects": NoValues
  "labels.thePrimaryProjectIsFixedAfterChatStarts": NoValues
  "labels.thePrimaryProjectCannotBeAReference": NoValues
  "labels.thisProjectAlreadyHasAWorktree": NoValues
  "labels.aReferenceProjectHasNoStartingPoint": NoValues
  "labels.theTaskBranchAlreadyExistsItsStartingPoint": NoValues
  "labels.taskIsNotCompletedOrCancelled": NoValues
  "labels.eachProjectMustBeAGitRepositoryTo": NoValues
  "labels.lockedWithGitWorktreeLock": NoValues
  "labels.cannotReadItsGitStatus": NoValues
  "labels.hasUncommittedChanges": NoValues
  "labels.delegationOpen": NoValues
  "labels.delegationRunning": NoValues
  "labels.delegationDirty": NoValues
  "labels.worktreeRootNotAbsolute": NoValues
  "labels.worktreeRootNotDirectory": NoValues
  "labels.worktreeRootInHome": NoValues
  "labels.worktreeRootInGit": NoValues
  "labels.worktreeRootUnwritable": NoValues
  "labels.worktreeRootUnavailable": NoValues
  "labels.worktreeRootUnsupported": NoValues
  "labels.delegationWorktreeUnavailable": NoValues
  "labels.worktreeCallNotResumable": NoValues
  "labels.hasCommitsNotReachableFromAnotherReference": NoValues
  "labels.worktreeNotFoundItMayHaveBeenDeleted": NoValues
  "labels.agentIsWorkingInThisDirectory": NoValues
  "labels.commitOrStashUncommittedChangesFirst": NoValues
  "labels.thisBranchIsCheckedOutInAnotherWorktree": NoValues
  "labels.branchNotFound": NoValues
  "labels.failedToSwitchBranch": NoValues
  "labels.invalidBranchName": NoValues
  "labels.invalidTagName": NoValues
  "labels.aBranchWithThisNameAlreadyExists": NoValues
  "labels.noLocalBranchIsCheckedOutSwitchTo": NoValues
  "labels.currentBranchHasNoUpstreamAndProjectHas": NoValues
  "labels.startingPointMustBeABranch": NoValues
  "labels.selectedStartingBranchNotFoundChooseAnotherIn": NoValues
  "labels.dependenciesAreNotCompletedAndAcceptedYet": NoValues
  "labels.dependencyCyclesAreNotAllowed": NoValues
  "labels.failedToCreateGitWorktree": NoValues
  "labels.terminalDaemonIsNotRunningPnpmDevDaemon": NoValues
  "labels.serviceStoppedOrPortOwnershipChangedRefreshAnd": NoValues
  "labels.agentCommandClaudeOrCodexNotFoundInstall": NoValues
  "labels.thisWindowsCommandRequiresCmdAntumiStartsAgents": NoValues
  "labels.openCodeUpgradeRequired": NoValues
  "labels.cliVersionUnreadable": NoValues
  "labels.taskIsStartingPleaseWait": NoValues
  "labels.taskNotFound": NoValues
  "labels.conversationNotFound": NoValues
  "labels.thisConversationSAgentIsStartingTryAgain": NoValues
  "labels.agentConcurrencyLimitReachedWaitForOtherConversations": NoValues
  "labels.chooseAnotherAgentForHandoff": NoValues
  "labels.projectMustBeAnExistingAbsoluteDirectory": NoValues
  "labels.upTo10ProjectsPerConversation": NoValues
  "labels.theSameProjectDirectoryCannotBeSelectedTwice": NoValues
  "labels.thisCoreHasNoSkillsLibrary": NoValues
  "labels.onlyHttpsGitRepositoryUrlsAreAccepted": NoValues
  "labels.thisRepositoryIsAlreadyInstalled": NoValues
  "labels.noUsableSkillsFoundSkillsNameSkillMd": NoValues
  "labels.skillMarketSearchFailed": NoValues
  "labels.skillsFromPlugin": NoValues
  "labels.skillRepositoryNotFound": NoValues
  "labels.noVersionToRollBackTo": NoValues
  "labels.commitNotFoundInRepositoryCheckForUpdates": NoValues
  "labels.twoRepositoriesContainSkillsWithTheSameName": NoValues
  "labels.skillFileIsTooLarge": NoValues
  "labels.thisCoreCannotManageMcpServers": NoValues
  "labels.mcpServerNotFound": NoValues
  "labels.anMcpServerWithThisNameAlreadyExists": NoValues
  "labels.theSameKeyWasEnteredTwice": NoValues
  "labels.workingDirectoryMustBeAnAbsolutePath": NoValues
  "labels.addressMustStartWithHttpOrHttps": NoValues
  "labels.thisServerIsNoLongerInTheOriginal": NoValues
  "labels.thisServerCannotBeImported": NoValues
  "labels.agentIsStillStartingWaitBeforeSending": NoValues
  "labels.agentIsStillProcessingThePreviousMessage": NoValues
  "labels.previousProviderGatewayStillRunning": NoValues
  "labels.claudeCodeAcceptsImagesUpTo5mb": NoValues
  "labels.noTurnIsCurrentlyRunning": NoValues
  "labels.thisRequestIsNoLongerAwaitingAnAnswer": NoValues
  "labels.browserIsNotRunning": NoValues
  "labels.theBrowserRunsInTheAntumiAppOpen": NoValues
  "labels.antumiAppAndCoreVersionsDifferUpdateThem": NoValues
  "labels.tabHasBeenClosed": NoValues
  "labels.openThisConversationSBrowserPanelFirst": NoValues
  "labels.youAreControllingThisTab": NoValues
  "labels.elementIsNoLongerOnThePage": NoValues
  "labels.thisConversationSAgentIsNotRunningIn": NoValues
  "labels.thisIsNotATerminalPanelShellAnd": NoValues
  "labels.agentStartupTimedOut": NoValues
  "labels.agentStartupCancelled": NoValues
  "labels.agentStopTimedOut": NoValues
  "labels.runningDaemonIsTooOldForChatRestart": NoValues
  "labels.earlierChatHistoryNotFound": NoValues
  "labels.thisOptionIsUnavailableHere": NoValues
  "labels.noQueuedMessages": NoValues
  "labels.thisAgentCannotStopBackgroundWork": NoValues
  "labels.noLongerRunningInBackground": NoValues
  "labels.memberIsEditingHere": NoValues
  "labels.redirectNotRunning": NoValues
  "labels.redirectReadOnly": NoValues
  "labels.redirectParentGone": NoValues
  "labels.thisAgentCannotAcceptInstructionsDuringATurn": NoValues
  "labels.dependenciesAreUnfinishedContinuePlanningInChatOr": NoValues
  "labels.dependenciesAreUnfinishedYouCanPlanButCannot": NoValues
  "labels.onlyReadOnlyPlansNeedSavingApprovedExecution": NoValues
  "labels.onlyRunningTasksCanBeSubmittedForReview": NoValues
  "labels.thisTaskHasNoChatAndCannotBe": NoValues
  "labels.agentIsStillWorkingSubmitAfterThisTurn": NoValues
  "labels.projectChecksAreRunningWaitUntilTheyFinish": NoValues
  "labels.projectChecksFailedOutputWasSentToAgent": NoValues
  "labels.commandsInProjectConfigurationHaveNotBeenApproved": NoValues
  "labels.projectConfigurationChangedConfirmItAgain": NoValues
  "labels.thisCoreDoesNotSupportProjectConfiguration": NoValues
  "labels.thisTaskHasNotStartedAChat": NoValues
  "labels.reopenTheCancelledTaskBeforeContinuing": NoValues
  "labels.completedTasksCannotBeCancelled": NoValues
  "labels.thisAgentDoesNotSupportThisOperationYet": NoValues
  "labels.agentReturnedNoResult": NoValues
  "labels.agentResponseTimedOut": NoValues
  "labels.taskHasBeenCancelled": NoValues
  "labels.onlyCancelledTasksCanBeReopened": NoValues
  "labels.aSuccessorTaskAlreadyContinuesThisTaskIt": NoValues
  "labels.thisConversationBelongsToATaskContinueFrom": NoValues
  "labels.conversationProjectFixed": NoValues
  "labels.conversationsWithoutAProjectRunInAntumiS": NoValues
  "labels.worktreeConversation": NoValues
  "labels.thisCoreDoesNotSupportChat": NoValues
  "labels.dependenciesAreUnfinishedOnlyPlanningIsAvailable": NoValues
  "labels.thisTaskIsAlreadyScheduled": NoValues
  "labels.thisScheduleIsNoLongerWaiting": NoValues
  "labels.thisScheduleIsStarting": NoValues
  "labels.scheduleNotFound": NoValues
  "labels.onlyConversationSchedulesCarryMessages": NoValues
  "labels.routineNotFound": NoValues
  "labels.groupChatNotFound": NoValues
  "labels.groupMembersCannotBeHandedOffToAnother": NoValues
  "labels.memberNotFoundInGroupChat": NoValues
  "labels.theMentionedMemberIsStillAnsweringWaitUntil": NoValues
  "labels.groupChatIsNotRunning": NoValues
  "labels.groupChatIsRunningPauseItOrWait": NoValues
  "labels.theChairIsWritingASummary": NoValues
  "labels.groupChatHasAlreadyBeenSummarized": NoValues
  "labels.membersAreSpeakingPauseOrWaitBeforeChanging": NoValues
  "labels.agentReturnedNoTextAnswer": NoValues
  "labels.thisTurnIsUnfinishedWaitBeforeForking": NoValues
  "labels.messageNotFound": NoValues
  "labels.routineIsPaused": NoValues
  "labels.previousRunIsUnfinishedSkippingThisRun": NoValues
  "labels.recurringRuleHasNoTimeSpecified": NoValues
  "labels.routineNeedsInstructionsOrAnImage": NoValues
  "labels.agentExitedWithoutLeavingAResult": NoValues
  "labels.taskHasAlreadyStarted": NoValues
  "labels.taskIsNoLongerRunning": NoValues
  "labels.planAnsweredBeforeItsTime": NoValues
  "labels.youResumedThisConversationYourself": NoValues
  "labels.conversationHandedOffToAnotherAgent": NoValues
  "labels.quotaLimitReachedAgainUsingTheLatestLimit": NoValues
  "labels.autoResumeAfterQuotaResetWasDisabled": NoValues
  "labels.thisQuotaLimitEventIsAlreadySettled": NoValues
  "labels.retryingPleaseWait": NoValues
  "labels.quotaLimitRecordNotFound": NoValues
  "labels.retryCouldNotResume": NoValues
  "labels.agentCouldNotStartInChatMode": NoValues
  "labels.agentSOriginalSessionNoLongerExists": NoValues
  "labels.cannotOpenPage": NoValues
  "labels.commitFailed": NoValues
  "labels.commitWasKeptLocallyButPushFailed": NoValues
  "labels.gitOperationFailed": NoValues
  "labels.invalidProjectConfigurationAntumiProjectJson": NoValues
  "labels.hoursAgo": { value1: number | string }
  "labels.yesterday": NoValues
  "labels.weeksAgo": { value1: number | string }
  "labels.branchDivergedSwitchToUpdate": NoValues
  "labels.notPushed": NoValues
  "labels.pushRejected": NoValues
  "labels.conversationInUseArchiveOrDeleteBeforeCleaning": NoValues
  "labels.channelWecomDuplicate": NoValues
  "labels.channelManaged": NoValues
  "labels.profileHasChannels": NoValues
  "labels.agentReadOnlyUnsupported": NoValues
  "labels.agentNoLockdown": NoValues
  "labels.channelsUnavailable": NoValues
  "labels.channelProjectNotRecent": NoValues
  "labels.channelCredentialInvalid": NoValues
  "labels.channelNotFound": NoValues
  "labels.profileForChannels": NoValues
  "labels.profileNotForChannels": NoValues
  "labels.invalidProxyUrl": NoValues
  "labels.unsupportedProxyProtocol": NoValues
  "labels.agentProxyUnavailable": NoValues
  "labels.memoryOriginAgent": NoValues
  "labels.memoryOriginUser": NoValues
  "labels.memoryOriginCaller": NoValues
  "labels.memoryOriginReview": NoValues
  "labels.memoryFull": NoValues
  "labels.memoryPendingFull": { count: unknown }
  "labels.memoryTooLong": { count: unknown }
  "labels.memorySecret": NoValues
  "labels.memoryOff": NoValues
  "labels.memoryNotFound": NoValues
  "labels.memoryProjectUnreadable": NoValues
  "labels.memoryForgetHeld": NoValues
  "labels.discussionPresetNotFound": NoValues
  "labels.discussionPresetNameTaken": NoValues
  "labels.discussionPresetChairInvalid": NoValues
  "labels.discussionPresetInvalid": NoValues
  "labels.discussionPresetsUnavailable": NoValues
  "labels.codingRulesUnsupported": NoValues
  "labels.codingRuleNotFound": NoValues
  "labels.codingRuleProjectRequired": NoValues
  "labels.codingRuleNativeNotFound": NoValues
  "labels.codingRuleNativeTooLarge": NoValues
  "labels.listSeparator": NoValues
  "labels.quoted": { text: unknown }
  "labels.colon": NoValues
  "labels.labelValue": { label: unknown; value: unknown }
  "labels.clauseSeparator": NoValues
  "labels.semicolonSeparator": NoValues
  "labels.parenthesized": { text: unknown }
  "AgentCoordinator.workMode": NoValues
  "AgentCoordinator.hands": NoValues
  "AgentCoordinator.coordinates": NoValues
  "AgentCoordinator.coordinatesHint": NoValues
  "AgentCoordinator.unattendedHint": NoValues
  "AgentCoordinator.confirm": { name: unknown }
  "Squads.coordinatorMemberProfile": { name: unknown }
  "Squads.unavailableMemberProfile": { name: unknown }
  "Squads.archivedMemberProfile": { name: unknown }
  "Squads.conflictingMemberProfile": { name: unknown }
  "Squads.createWithAgentHint": NoValues
  "Squads.leaderDuty": NoValues
  "Squads.readOnlyUnsupportedTag": NoValues
  "Squads.capabilityReadOnlyUnsupported": { agent: unknown }
  "Squads.developmentTesting": NoValues
  "Squads.readOnlyAnalysis": NoValues
  "Squads.developers": { developers: unknown }
  "Squads.readOnly": { readers: unknown }
  "Squads.developmentSquads": NoValues
  "Squads.search": NoValues
  "Squads.noSearchMatches": { query: unknown }
  "Squads.inUse": { value1: unknown }
  "Squads.archived": { value1: unknown }
  "Squads.noArchivedSquads": NoValues
  "Squads.newSquad": { value1: unknown; value2: unknown }
  "Squads.preFillLeaderDeveloperReviewerRoles": NoValues
  "Squads.noDescription": NoValues
  "Squads.restoreSquad": NoValues
  "Squads.archiveSquad": NoValues
  "Squads.edit": { value1: unknown }
  "Squads.member": { value1: unknown }
  "Squads.teamMembers": NoValues
  "Squads.developmentAndTestingRunSequentiallyReadOnlyAnalysis": NoValues
  "Squads.instructionsForTheLeader": NoValues
  "Squads.noneTheLeaderAssignsWorkBasedOnThe": NoValues
  "Squads.runningTasksKeepTheirStartupConfigurationChangesHere": NoValues
  "Squads.collapse": { value1: unknown }
  "Squads.untitled": NoValues
  "Squads.makeLeader": NoValues
  "Squads.name": { value1: unknown }
  "Squads.capability": { value1: unknown }
  "Squads.permissionMode": { value1: unknown }
  "Squads.followsAgent": { mode: unknown }
  "Squads.capability_1905": NoValues
  "Squads.readOnlyAnalysisReview": NoValues
  "Squads.readAnalyzeAndReviewCodeWithoutEditingMultiple": NoValues
  "Squads.editCodeAndRunTestsSequentiallyWithOther": NoValues
  "Squads.roleDescription": { value1: unknown }
  "Squads.responsibilitiesExpertiseAndDeliveryRequirements": NoValues
  "Squads.breakDownWorkCoordinateDevelopmentAndReviewSummarize": NoValues
  "Squads.development": NoValues
  "Squads.implementFeaturesAndRunRelevantChecksAndTests": NoValues
  "Squads.reviewCorrectnessEdgeCasesAndCodeQualityReport": NoValues
  "Squads.checkSquadConfiguration": NoValues
  "Squads.chooseEditableMember": NoValues
  "Squads.saveFailed": NoValues
  "Squads.squadName": { value1: unknown }
  "Squads.forExampleWebsiteTeam": NoValues
  "Squads.shortDescription": { value1: unknown }
  "Squads.whatThisSquadDoesShownInTheSquad": NoValues
  "Squads.backToSquad": { name: unknown }
  "Squads.needTwoMembers": NoValues
  "Squads.autosaved": NoValues
  "Squads.notSaved": { message: unknown }
  "Squads.pickSeatToEdit": NoValues
  "Squads.upToMembersIncludingTheLeader": { MAX_MEMBERS: number | string }
  "Squads.addMember": NoValues
  "Squads.optional": NoValues
  "Squads.assignmentRulesCollaborationAndAcceptanceCriteriaReadBy": NoValues
  "Squads.createSquad": NoValues
  "Squads.edit_1926": { value1: unknown }
  "Squads.backToSquadList": NoValues
  "Squads.newDevelopmentSquad": NoValues
  "Squads.preFilledWithLeaderDeveloperAndReviewerChange": NoValues
  "Squads.aReadOnlyLeaderCoordinatesMembersBreaksDown": NoValues
  "Squads.newSquad_1931": { value1: unknown }
  "TaskExecutorPicker.unavailable": NoValues
  "TaskExecutorPicker.chooseLater": NoValues
  "TaskExecutorPicker.recommendedSingleAgent": NoValues
  "TaskExecutorPicker.singleAgent": NoValues
  "TaskExecutorPicker.developmentSquadMembers": { value1: number | string; value2: unknown }
  "TaskExecutorPicker.archived": NoValues
  "TaskExecutorPicker.taskAssignee": NoValues
  "TaskLaunchDialog.runsAsAgent": { name: unknown }
  "TaskLaunchDialog.startTask": NoValues
  "TaskLaunchDialog.mode": NoValues
  "TaskLaunchDialog.dependenciesAreUnfinishedOnlyPlanningIsAvailableNow": NoValues
  "TaskLaunchDialog.planFirstThenExecuteAfterApproval": NoValues
  "AgentChannels.taskProfile": NoValues
  "AgentChannels.taskProfileHint": NoValues
  "AgentChannels.taskProfileNone": NoValues
  "AgentChannels.taskProfileNoneHint": NoValues
  "AgentChannels.taskProfileGone": NoValues
  "AgentChannels.projectsHintOpen": NoValues
  "AgentChannels.hintDetailEach": NoValues
  "AgentChannels.eachLine": { how: unknown }
  "AgentChannels.lockedChip": NoValues
  "AgentChannels.openChip": NoValues
  "AgentChannels.stepRun": NoValues
  "AgentChannels.stepRunHint": NoValues
  "AgentChannels.runLocked": NoValues
  "AgentChannels.runLockedHint": NoValues
  "AgentChannels.runOpen": NoValues
  "AgentChannels.runOpenHint": { how: unknown }
  "AgentChannels.runRequired": NoValues
  "AgentChannels.confirmOpen": { platform: unknown; how: unknown }
  "AgentChannels.openConfirm": NoValues
  "AgentChannels.openTimeout": NoValues
  "AgentChannels.openTimeoutFollow": NoValues
  "AgentChannels.openTimeoutCustom": NoValues
  "AgentChannels.openTimeoutNone": NoValues
  "AgentChannels.openTimeoutMinutes": NoValues
  "AgentChannels.openTimeoutHint": NoValues
  "AgentChannels.hintDetail": NoValues
  "AgentChannels.daemonOutdated": { pid: unknown }
  "AgentChannels.saveFirst": NoValues
  "AgentChannels.quotaHint": { agent: unknown }
  "AgentChannels.add": { platform: unknown }
  "AgentChannels.edit": NoValues
  "AgentChannels.remove": NoValues
  "AgentChannels.removeConfirm": NoValues
  "AgentChannels.requests": NoValues
  "AgentChannels.stateOff": NoValues
  "AgentChannels.stateDisabled": NoValues
  "AgentChannels.stateConnecting": NoValues
  "AgentChannels.stateConnected": { name: unknown }
  "AgentChannels.stateConnectedUnnamed": NoValues
  "AgentChannels.stateFailed": { error: unknown }
  "AgentChannels.missingCredentials": NoValues
  "AgentChannels.step1": NoValues
  "AgentChannels.slack.create": NoValues
  "AgentChannels.openConsole": NoValues
  "AgentChannels.copyManifest": NoValues
  "AgentChannels.step2": NoValues
  "AgentChannels.slack.tokens": NoValues
  "AgentChannels.feishu.create": NoValues
  "AgentChannels.feishu.tokens": NoValues
  "AgentChannels.feishu.ids": NoValues
  "AgentChannels.lark.create": NoValues
  "AgentChannels.lark.tokens": NoValues
  "AgentChannels.lark.ids": NoValues
  "AgentChannels.connectorStartFailed": NoValues
  "AgentChannels.wecom.create": NoValues
  "AgentChannels.wecom.tokens": NoValues
  "AgentChannels.wecom.ids": NoValues
  "AgentChannels.wecom-invalid-credentials": NoValues
  "AgentChannels.wecom-auth-timeout": NoValues
  "AgentChannels.wecom-connection-replaced": NoValues
  "AgentChannels.deliveryTimeout": NoValues
  "AgentChannels.deliveryUnconfirmed": NoValues
  "AgentChannels.deliveryRefused": NoValues
  "AgentChannels.deliveryRateLimited": NoValues
  "AgentChannels.deliveryOffline": NoValues
  "AgentChannels.deliveryNoToken": NoValues
  "AgentChannels.deliveryIssue": NoValues
  "AgentChannels.wecom-access-revoked": NoValues
  "AgentChannels.wecom-delivery-expired": NoValues
  "AgentChannels.wecom-stream-expired": NoValues
  "AgentChannels.wecom-rate-limit": NoValues
  "AgentChannels.wecom-offline": NoValues
  "AgentChannels.wecom-unconfirmed": NoValues
  "AgentChannels.wecom-invalid-delivery": NoValues
  "AgentChannels.wecom-rejected": NoValues
  "AgentChannels.delivery.pending": { sent: unknown; total: unknown }
  "AgentChannels.delivery.sent": { sent: unknown; total: unknown }
  "AgentChannels.delivery.failed": { sent: unknown; total: unknown }
  "AgentChannels.delivery.unknown": { sent: unknown; total: unknown }
  "AgentChannels.dingtalk.create": NoValues
  "AgentChannels.dingtalk.tokens": NoValues
  "AgentChannels.dingtalk.ids": NoValues
  "AgentChannels.tokenStored": NoValues
  "AgentChannels.step3": NoValues
  "AgentChannels.projectsHint": NoValues
  "AgentChannels.projectsPicked": { count: unknown }
  "AgentChannels.filterProjects": NoValues
  "AgentChannels.noMatch": NoValues
  "AgentChannels.noProjects": NoValues
  "AgentChannels.step4": NoValues
  "AgentChannels.users": NoValues
  "AgentChannels.places": NoValues
  "AgentChannels.slack.ids": NoValues
  "AgentChannels.allowTaskCreation": NoValues
  "AgentChannels.taskCreationHint": NoValues
  "AgentChannels.reportTasks": NoValues
  "AgentChannels.reportTasksHint": NoValues
  "AgentChannels.reportTasksChip": NoValues
  "AgentChannels.cards": NoValues
  "AgentChannels.cardsHint": NoValues
  "AgentChannels.owners": NoValues
  "AgentChannels.ownersMissing": NoValues
  "AgentChannels.cardStart": NoValues
  "AgentChannels.cardReview": NoValues
  "AgentChannels.cardReviewOwnerOrAsker": NoValues
  "AgentChannels.cardReviewOwner": NoValues
  "AgentChannels.cardReviewNone": NoValues
  "AgentChannels.cardsSetup": NoValues
  "AgentChannels.cardsChip": NoValues
  "AgentChannels.stepTasks": NoValues
  "AgentChannels.stepTasksHint": NoValues
  "AgentChannels.taskCreationChip": NoValues
  "AgentChannels.ownersHint": NoValues
  "AgentChannels.cardStartHint": NoValues
  "AgentChannels.cardReviewOwnerOrAskerHint": NoValues
  "AgentChannels.cardReviewOwnerHint": NoValues
  "AgentChannels.cardReviewNoneHint": NoValues
  "AgentChannels.cardsSetupShort": NoValues
  "AgentChannels.toolsScopesShort": { count: unknown }
  "AgentChannels.tools": NoValues
  "AgentChannels.toolsHint": NoValues
  "AgentChannels.toolsRead": NoValues
  "AgentChannels.toolsWrite": NoValues
  "AgentChannels.toolsRiskWrite": NoValues
  "AgentChannels.toolsRiskRead": NoValues
  "AgentChannels.toolsRiskInstructions": NoValues
  "AgentChannels.toolsRiskShown": NoValues
  "AgentChannels.toolsRiskSecret": NoValues
  "AgentChannels.toolsScopes": { count: unknown }
  "AgentChannels.copyScopes": NoValues
  "AgentChannels.docLocation": NoValues
  "AgentChannels.docLocationKind": NoValues
  "AgentChannels.docWikiNode": NoValues
  "AgentChannels.docWikiSpace": NoValues
  "AgentChannels.docFolder": NoValues
  "AgentChannels.docLocationPlaceholder": NoValues
  "AgentChannels.docLocationHint": NoValues
  "AgentChannels.docAccess": NoValues
  "AgentChannels.docAccessEdit": NoValues
  "AgentChannels.docAccessView": NoValues
  "AgentChannels.docAccessNone": NoValues
  "AgentChannels.toolsChip": { count: unknown }
  "AgentChannels.wrote": NoValues
  "AgentChannels.followUps": NoValues
  "AgentChannels.followUpsHint": NoValues
  "AgentChannels.followUpsScope": { scope: unknown }
  "AgentChannels.followUpsChip": NoValues
  "AgentChannels.allowDirect": NoValues
  "AgentChannels.step5": NoValues
  "AgentChannels.dailyPerUser": NoValues
  "AgentChannels.dailyTotal": NoValues
  "AgentChannels.maxConcurrent": NoValues
  "AgentChannels.turnTimeout": NoValues
  "AgentChannels.instructionsHint": NoValues
  "AgentChannels.offlineHint": NoValues
  "AgentChannels.invalid": { field: unknown }
  "AgentChannels.save": NoValues
  "AgentChannels.cancel": NoValues
  "AgentChannels.noRequests": NoValues
  "AgentChannels.earlier": NoValues
  "AgentChannels.direct": NoValues
  "AgentChannels.imagesOnly": NoValues
  "AgentChannels.request.queued": NoValues
  "AgentChannels.request.running": NoValues
  "AgentChannels.request.answered": NoValues
  "AgentChannels.request.failed": NoValues
  "AgentChannels.request.refused": NoValues
  "AgentChannels.request.timeout": NoValues
  "AgentChannels.refusalAcl": NoValues
  "AgentChannels.refusalQuota": NoValues
  "AgentChannels.refusalRestarted": NoValues
  "AgentChannels.redacted": NoValues
  "AgentChannels.images": { count: unknown }
  "AgentChannels.seconds": { count: unknown }
  "AgentChannels.tokens": { count: unknown }
  "AgentChannels.answer": NoValues
  "AgentChannels.question": NoValues
  "AgentChannels.failure": NoValues
  "AgentChannels.viewDetail": NoValues
  "AgentChannels.collapseDetail": NoValues
  "AgentChannels.refresh": NoValues
  "AgentChannels.detailLoadFailed": NoValues
  "AgentChannels.answerPending": NoValues
  "AgentChannels.startFailed": NoValues
  "AgentChannels.noAnswer": NoValues
  "AgentChannels.reads": NoValues
  "AgentChannels.noReads": NoValues
  "AgentChannels.onPlatform": { platform: unknown; state: unknown }
  "AgentChannels.editTitle": { platform: unknown }
  "AgentChannels.scopeProjects": { count: unknown }
  "AgentChannels.scopeAskers": { count: unknown }
  "AgentChannels.scopeDaily": { count: unknown }
  "AgentChannels.none": NoValues
  "ProfileEditor.work": NoValues
  "ProfileEditor.workIdle": NoValues
  "ProfileEditor.none": NoValues
  "ProfileEditor.homeNone": NoValues
  "ProfileEditor.config": NoValues
  "ProfileEditor.routines": NoValues
  "ProfileEditor.routineCount": { count: number | string }
  "ProfileEditor.routinesSaveHint": NoValues
  "ProfileEditor.homeSaveHint": NoValues
  "ProfileEditor.channelsSaveHint": NoValues
  "ProfileEditor.workUnderWay": { count: unknown }
  "ProfileEditor.workWaiting": { count: unknown }
  "ProfileEditor.agentUnfitForConnections": NoValues
  "ProfileEditor.platformNoLockdown": NoValues
  "ProfileEditor.platformUnattendedUnsupported": NoValues
  "ProfileEditor.channels": NoValues
  "ProfileEditor.navigation": NoValues
  "ProfileEditor.notEnabled": NoValues
  "ProfileEditor.connectionCount": { count: number | string }
  "ProfileEditor.localAvailable": NoValues
  "ProfileEditor.platformOnly": NoValues
  "ProfileEditor.unsaved": NoValues
  "ProfileEditor.rerollAvatar": NoValues
  "ProfileEditor.rerollAvatarHint": NoValues
  "ProfileEditor.saved": NoValues
  "ProfileEditor.savedConfiguration": NoValues
  "ProfileEditor.newDraft": NoValues
  "ProfileEditor.draftRetained": NoValues
  "ProfileEditor.draftMemory": NoValues
  "ProfileEditor.unsavedNewDiscarded": NoValues
  "ProfileEditor.saveHint": NoValues
  "ProfileEditor.unavailableTarget": { name: unknown }
  "ProfileEditor.discard": NoValues
  "ProfileEditor.discardQuestion": NoValues
  "ProfileEditor.saving": NoValues
  "ProfileEditor.noAgents": NoValues
  "ProfileEditor.noTeams": NoValues
  "ProfileEditor.channelToolsNotice": NoValues
  "ProfileEditor.saveBeforeConnect": NoValues
  "ProfileEditor.afterSaving": NoValues
  "ProfileEditor.routinesForChannels": NoValues
  "ProfileEditor.nameRequired": NoValues
  "ProfileEditor.unsupportedPlatformAgent": NoValues
  "ProfileEditor.instructions": NoValues
  "ProfileEditor.editable": NoValues
  "ProfileEditor.fromDescription": { text: unknown }
  "ProfileEditor.fromTemplate": { name: unknown }
  "ProfileEditor.redraft": NoValues
  "ProfileEditor.redrafting": NoValues
  "ProfileEditor.redraftOverwrite": NoValues
  "ProfileEditor.capability": NoValues
  "ProfileEditor.readOnly": NoValues
  "ProfileEditor.develops": NoValues
  "ProfileEditor.readOnlyHelp": NoValues
  "ProfileEditor.developHelp": NoValues
  "ProfileEditor.moreSettings": NoValues
  "ProfileEditor.runsOn": { agent: unknown }
  "ProfileEditor.defaultModel": NoValues
  "ProfileEditor.askFollows": NoValues
  "ProfileEditor.askMode": { mode: unknown }
  "ProfileEditor.groupRunner": NoValues
  "ProfileEditor.groupOthers": NoValues
  "ProfileEditor.groupRules": NoValues
  "ProfileEditor.engineRoute": NoValues
  "ProfileEditor.engineRouteHint": NoValues
  "ProfileEditor.route": NoValues
  "ProfileEditor.ask": NoValues
  "ProfileEditor.askHint": NoValues
  "ProfileEditor.workModeHint": NoValues
  "ProfileEditor.dispatchOnly": NoValues
  "ProfileEditor.dispatchNobody": NoValues
  "ProfileEditor.pickCallable": NoValues
  "ProfileEditor.when": NoValues
  "ProfileEditor.whenHint": NoValues
  "ProfileEditor.unattended": NoValues
  "ProfileEditor.unattendedHint": NoValues
  "ProfileEditor.callable": NoValues
  "ProfileEditor.callableHint": NoValues
  "ProfileEditor.callableTeams": NoValues
  "ProfileEditor.callableTeamsHint": NoValues
  "ProfileEditor.codingRulesHint": NoValues
  "ProfileEditor.skillsHint": NoValues
  "ProfileEditor.mcpHint": NoValues
  "ProfileEditor.sameAsAgent": { agent: unknown }
  "ProfileEditor.noneSelected": NoValues
  "ProfileEditor.selectedCount": { count: unknown }
  "ProfileEditor.laterNote": NoValues
  "ProfileEditor.saveOnly": NoValues
  "ProfileEditor.saveAndTry": NoValues
  "ProfileEditor.createHint": NoValues
  "ProfileEditor.tryPrompt": NoValues
  "ProfileEditor.goTo": { section: unknown }
  "ProfileEditor.platformOffNote": NoValues
  "ProfileEditor.memory": NoValues
  "ProfileEditor.memoryOff": NoValues
  "ProfileEditor.memoryCount": { count: number | string }
  "ProfileEditor.memoryCountWaiting": { count: unknown; waiting: unknown }
  "ProfileEditor.memorySaveHint": NoValues
  "AgentRoutines.hint": NoValues
  "AgentRoutines.none": NoValues
  "AgentRoutines.create": NoValues
  "AgentRoutines.on": NoValues
  "AgentRoutines.paused": NoValues
  "PinnedAgentSection.awaiting": NoValues
  "PinnedAgentSection.running": NoValues
  "PinnedAgentSection.idle": NoValues
  "PinnedAgentSection.unread": NoValues
  "PinnedAgentSection.waiting": { count: number | string }
  "PinnedAgentSection.toReview": { count: number | string }
  "PinnedAgentSection.runningMany": { count: unknown }
  "PinnedAgentSection.items": { name: unknown }
  "PinnedDiscussionSection.title": NoValues
  "PinnedDiscussionSection.members": { names: unknown }
  "AgentWork.handedOut": NoValues
  "AgentWork.handedOutTo": { name: unknown; title: unknown }
  "AgentWork.handedOutAsking": NoValues
  "AgentWork.empty": NoValues
  "AgentWork.tasks": NoValues
  "AgentWork.calls": NoValues
  "AgentWork.runs": NoValues
  "AgentWork.done": NoValues
  "AgentWork.showAll": { count: unknown }
  "AgentWork.fromChannel": NoValues
  "AgentWork.awaiting": NoValues
  "AgentWork.askedBy": { title: unknown }
  "AgentWork.queued": NoValues
  "AgentWork.running": NoValues
  "AgentWork.runWaiting": NoValues
  "AgentWork.runNotStarted": NoValues
  "AgentWork.runSkipped": NoValues
  "AgentWork.runCompleted": NoValues
  "AgentWork.runFailed": NoValues
  "AgentWork.runInterrupted": NoValues
  "AgentWork.threads": NoValues
  "AgentHome.title": NoValues
  "AgentHome.hint": NoValues
  "AgentHome.none": NoValues
  "AgentHome.forChannels": NoValues
  "AgentHome.projects": NoValues
  "AgentHome.projectsHint": NoValues
  "AgentHome.followsHint": NoValues
  "AgentHome.open": NoValues
  "AgentHome.reset": NoValues
  "AgentHome.resetConfirm": { name: unknown }
  "AgentWechat.switch": NoValues
  "AgentWechat.hint": NoValues
  "AgentWechat.activeHint": NoValues
  "AgentWechat.confirm": { name: unknown }
  "AgentWechat.unpaired": NoValues
  "AgentWechat.toSettings": NoValues
  "AgentPatrol.title": NoValues
  "AgentPatrol.hint": NoValues
  "AgentPatrol.switch": NoValues
  "AgentPatrol.quota": NoValues
  "AgentPatrol.on": { schedule: unknown; reads: unknown }
  "AgentPatrol.reads": NoValues
  "AgentPatrol.writes": NoValues
  "AgentPatrol.paused": NoValues
  "AgentPatrol.off": NoValues
  "AgentPatrol.edit": NoValues
  "AgentPatrol.routineTitle": { name: unknown }
  "AgentPatrol.unattendedUnsupported": { agent: unknown }
  "AgentPatrol.forChannels": NoValues
  "AgentPatrol.archived": NoValues
  "AgentPatrol.notSaved": NoValues
  "AgentPatrol.homeUnsupported": NoValues
  "ConversationHandoff.handoff": NoValues
  "ConversationHandoff.taskTitle": { title: unknown }
  "ConversationHandoff.sourceNote": { title: unknown }
  "ConversationHandoff.noProjects": NoValues
  "ConversationHandoff.hint": NoValues
  "ConversationHandoff.submit": NoValues
  "AgentProfiles.archiveWithRoutines": { name: unknown; count: number | string }
  "AgentProfiles.audienceChannelsOpenDetail": NoValues
  "AgentProfiles.archiveSelectedQuestion": { count: unknown }
  "AgentProfiles.createSubtitle": NoValues
  "AgentProfiles.restart": NoValues
  "AgentProfiles.startingHint": NoValues
  "AgentProfiles.cardLabel": { name: unknown }
  "AgentProfiles.mainConversation": NoValues
  "AgentProfiles.waitingToStart": NoValues
  "AgentProfiles.waitingForParent": NoValues
  "AgentProfiles.waitingForWriter": NoValues
  "AgentProfiles.waitingForCapacity": NoValues
  "AgentProfiles.needsAttention": NoValues
  "AgentProfiles.questionWaiting": NoValues
  "AgentProfiles.workingHint": NoValues
  "AgentProfiles.noResult": NoValues
  "AgentProfiles.details": NoValues
  "AgentProfiles.handleRequest": NoValues
  "AgentProfiles.dispatchHint": NoValues
  "AgentProfiles.chooseRole": NoValues
  "AgentProfiles.goal": NoValues
  "AgentProfiles.goalPlaceholder": NoValues
  "AgentProfiles.context": NoValues
  "AgentProfiles.contextPlaceholder": NoValues
  "AgentProfiles.noAvailable": NoValues
  "AgentProfiles.resultReturned": NoValues
  "AgentProfiles.resultReceived": NoValues
  "AgentProfiles.resultsReceived": { count: unknown }
  "AgentProfiles.moreCalls": NoValues
  "AgentProfiles.history": NoValues
  "AgentProfiles.hideFinishedCalls": NoValues
  "AgentProfiles.restoreHiddenCalls": { count: unknown }
  "AgentProfiles.finishedCallsHidden": NoValues
  "AgentProfiles.result": NoValues
  "AgentProfiles.loadingCalls": NoValues
  "AgentProfiles.fixedConfig": NoValues
  "AgentProfiles.delegating": NoValues
  "AgentProfiles.back": NoValues
  "AgentProfiles.title": NoValues
  "AgentProfiles.pinToSidebar": NoValues
  "AgentProfiles.unpinFromSidebar": NoValues
  "AgentProfiles.agentActions": { name: unknown }
  "AgentProfiles.roles": NoValues
  "AgentProfiles.search": NoValues
  "AgentProfiles.noSearchMatches": { query: unknown }
  "AgentProfiles.role": NoValues
  "AgentProfiles.speed": NoValues
  "AgentProfiles.defaultSpeed": NoValues
  "AgentProfiles.configure": NoValues
  "AgentProfiles.create": NoValues
  "AgentProfiles.noArchived": NoValues
  "AgentProfiles.chat": NoValues
  "AgentProfiles.edit": NoValues
  "AgentProfiles.archive": NoValues
  "AgentProfiles.delete": NoValues
  "AgentProfiles.deleteQuestion": { name: unknown }
  "AgentProfiles.deleteDescription": NoValues
  "AgentProfiles.deleteActive": NoValues
  "AgentProfiles.deleteBlocked": NoValues
  "AgentProfiles.deleteBlockedDescription": NoValues
  "AgentProfiles.deleteBlockedClose": NoValues
  "AgentProfiles.deleteBlocker.conversation": NoValues
  "AgentProfiles.deleteBlocker.delegation": NoValues
  "AgentProfiles.deleteBlocker.task": NoValues
  "AgentProfiles.deleteBlocker.team": NoValues
  "AgentProfiles.deleteBlocker.routine": NoValues
  "AgentProfiles.deleteBlocker.source": NoValues
  "AgentProfiles.deleteBlocker.discussionPreset": NoValues
  "AgentProfiles.deleteBlocker.channel": NoValues
  "AgentProfiles.restore": NoValues
  "AgentProfiles.name": NoValues
  "AgentProfiles.instructions": NoValues
  "AgentProfiles.engine": NoValues
  "AgentProfiles.engineRoute": NoValues
  "AgentProfiles.engineOwnMemory": { agent: unknown }
  "AgentProfiles.allowEdits": NoValues
  "AgentProfiles.inWorktree": NoValues
  "AgentProfiles.inWorktreeHint": NoValues
  "AgentProfiles.worktreeBadge": NoValues
  "AgentProfiles.scopeBadge": NoValues
  "AgentProfiles.worktreeLayingOut": NoValues
  "AgentProfiles.worktreeSetup": NoValues
  "AgentProfiles.worktreeOutcome": { commits: unknown; changes: unknown }
  "AgentProfiles.worktreeOnOtherBranch": { branch: unknown }
  "AgentProfiles.worktreeUnread": NoValues
  "AgentProfiles.worktreeRemoved": NoValues
  "AgentProfiles.callModeFromAgent": NoValues
  "AgentProfiles.callModeFromPicked": NoValues
  "AgentProfiles.callModeFromCaller": NoValues
  "AgentProfiles.callModeFromFence": NoValues
  "AgentProfiles.callModeNextStart": { mode: unknown }
  "AgentProfiles.callModeUnknown": NoValues
  "AgentProfiles.callModeNarrower": NoValues
  "AgentProfiles.copyBranch": NoValues
  "AgentProfiles.branchCopied": NoValues
  "AgentProfiles.skills": NoValues
  "AgentProfiles.skillsUnsupported": { agent: unknown }
  "AgentProfiles.skillsUnsupportedShort": NoValues
  "AgentProfiles.delegationModeCaller": NoValues
  "AgentProfiles.searchSkills": NoValues
  "AgentProfiles.searchMcp": NoValues
  "AgentProfiles.customMember": NoValues
  "AgentProfiles.saveFromConversation": NoValues
  "AgentProfiles.moreActions": NoValues
  "AgentProfiles.editAgent": NoValues
  "AgentProfiles.calls": NoValues
  "AgentProfiles.delegate": NoValues
  "AgentProfiles.dispatch": NoValues
  "AgentProfiles.noCalls": NoValues
  "AgentProfiles.openConversation": NoValues
  "AgentProfiles.cancelCall": NoValues
  "AgentProfiles.parent": NoValues
  "AgentProfiles.callState.queued": NoValues
  "AgentProfiles.callState.starting": NoValues
  "AgentProfiles.callState.running": NoValues
  "AgentProfiles.callState.awaiting": NoValues
  "AgentProfiles.callState.completed": NoValues
  "AgentProfiles.callState.failed": NoValues
  "AgentProfiles.callState.cancelled": NoValues
  "AgentProfiles.delegatedAgent": NoValues
  "AgentProfiles.groupLabel": { count: unknown }
  "AgentProfiles.dispatchedAt": { time: unknown }
  "AgentProfiles.summaryWorking": { count: unknown }
  "AgentProfiles.summaryAwaiting": { count: unknown }
  "AgentProfiles.summaryDone": { count: unknown }
  "AgentProfiles.summaryFailed": { count: unknown }
  "AgentProfiles.audience": NoValues
  "AgentProfiles.audienceUser": NoValues
  "AgentProfiles.audienceChannels": NoValues
  "AgentProfiles.audienceUserHint": NoValues
  "AgentProfiles.audienceChannelsHint": NoValues
  "AgentProfiles.audienceChannelsDetail": NoValues
  "AgentProfiles.audienceLocked": NoValues
  "AgentProfiles.channelsRunHint": NoValues
  "AgentProfiles.discussions": NoValues
  "SchedulePicker.schedule": NoValues
  "SchedulePicker.waitsIfQuotaOrRunSlotsAreUnavailable": NoValues
  "SchedulePicker.whenQuotaResets": NoValues
  "SchedulePicker.atASpecificTime": NoValues
  "SchedulePicker.notBefore": NoValues
  "SchedulePicker.runsUnattendedInMode": { value1: unknown; settings: string; link: MessageTag; value3: unknown }
  "ChannelConversation.readOnly": NoValues
  "ChannelConversation.viewFull": NoValues
  "ChannelConversation.full": NoValues
  "ChannelConversation.loadFailed": NoValues
  "ChannelConversation.origin": { platform: unknown; asker: unknown; place: unknown }
  "ChatComposer.channelNotPosted": { send: unknown; platform: unknown }
  "ChatComposer.sendKeyHint": { keys: unknown }
  "ChatComposer.sendToAgentNow": { keys: unknown }
  "ChatComposer.interruptAndSend": NoValues
  "ChatComposer.editingMessage": NoValues
  "ChatComposer.cancelEdit": NoValues
  "ChatComposer.restoreFiles": NoValues
  "ChatComposer.restoreFilesPreview": { count: unknown; insertions: unknown; deletions: unknown }
  "ChatComposer.restoreFilesNothing": NoValues
  "ChatComposer.restoreFilesHint": NoValues
  "ChatComposer.interruptAndSendTooltip": { value1: unknown; keys: unknown }
  "ChatComposer.interruptAndSendQueued": NoValues
  "ChatComposer.quotes": { value1: number | string }
  "ChatComposer.imagesOnly": NoValues
  "ChatComposer.images": { value1: number | string }
  "ChatComposer.scheduleMessage": NoValues
  "ChatComposer.scheduleSendWhenQuotaResetsOrAtA": NoValues
  "ChatComposer.instructionsToSendToAgentWhenDue": NoValues
  "ChatComposer.messageToSendWhenDue": NoValues
  "ChatComposer.instructionsWhenDueLeaveEmptyToImplementThe": NoValues
  "ChatComposer.attachImages": { count: number | string }
  "ChatComposer.attachQuotes": { count: number | string }
  "ChatComposer.sendThisMessage": NoValues
  "ChatComposer.insertIntoTheCurrentTurnImmediately": NoValues
  "ChatComposer.moveUp": NoValues
  "ChatComposer.moveDown": NoValues
  "ChatComposer.insertNow": NoValues
  "ChatComposer.editInComposer": NoValues
  "ChatComposer.previousTurnUnfinishedNotSent": NoValues
  "ChatComposer.sendAfterThisTurn": NoValues
  "ChatComposer.unsentMessages": { value1: unknown }
  "ChatComposer.queuedMessages": { value1: unknown }
  "ChatComposer.next": { value1: unknown }
  "ChatComposer.resumeSendingTheFirstMessage": NoValues
  "ChatComposer.retryTheFirstMessageAboveFirst": NoValues
  "ChatComposer.sendingFirstMessage": NoValues
  "ChatComposer.starting": { value1: unknown }
  "ChatComposer.switchingPermission": NoValues
  "ChatComposer.messageToAgent": NoValues
  "ChatComposer.askHelper": NoValues
  "ChatComposer.handOffToAddInstructionsOrPressEnter": { value1: unknown; send: unknown }
  "ChatComposer.memberEditing": NoValues
  "ChatComposer.messageAgentEnterToSendShiftEnterFor": { send: unknown; value1: unknown; value2: unknown }
  "ChatComposer.forCommands": NoValues
  "ChatComposer.toReferenceFiles": NoValues
  "ChatComposer.useSuggestion": { value1: unknown }
  "ChatComposer.imagesAreStillUploading": NoValues
  "ChatComposer.thisCoreCannotScheduleMessagesWithImagesYet": NoValues
  "ChatComposer.handOff": NoValues
  "ChatComposer.handOffTo": { value1: unknown }
  "ChatComposer.cannotHandOffYet": { value1: unknown }
  "ChatComposer.handOffToEnter": { stops: string; from: unknown; value2: unknown; keys: unknown }
  "ChatComposer.waysToSend": NoValues
  "ChatComposer.send": NoValues
  "ChatComposer.interrupt": NoValues
  "ChatComposer.interrupting": NoValues
  "ChatComposer.interruptFailed": { error: unknown }
  "ChatComposer.interruptUnfinished": NoValues
  "ChatComposer.forceStop": NoValues
  "ChatComposer.forceStopping": NoValues
  "ChatComposer.forceStopFailed": { error: unknown }
  "ChatComposer.cancelStartup": NoValues
  "ChatComposer.sendAfterTheTurn": NoValues
  "ChatComposer.sendToNewConversation": NoValues
  "ConfigurationCopy.suffix": NoValues
  "ConfigurationCopy.number": { number: unknown }
  "TeamCalls.title": NoValues
  "TeamCalls.openTask": NoValues
  "TeamCalls.queued": NoValues
  "TeamCalls.starting": NoValues
  "TeamCalls.running": NoValues
  "TeamCalls.awaiting": NoValues
  "TeamCalls.paused": NoValues
  "TeamCalls.review": NoValues
  "TeamCalls.failed": NoValues
  "TeamCalls.cancelled": NoValues
  "TeamCalls.waiterName": { name: unknown; team: unknown }
  "TeamCalls.stoppedName": { team: unknown }
  "TeamCalls.stoppedNote": NoValues
  "TeamCalls.pausedNote": NoValues
  "HandedOutTasks.title": NoValues
  "HandedOutTasks.openTask": NoValues
  "HandedOutTasks.cancel": NoValues
  "HandedOutTasks.planFirst": NoValues
  "HandedOutTasks.queued": NoValues
  "HandedOutTasks.starting": NoValues
  "HandedOutTasks.running": NoValues
  "HandedOutTasks.awaiting": NoValues
  "HandedOutTasks.review": NoValues
  "HandedOutTasks.done": NoValues
  "HandedOutTasks.failed": NoValues
  "HandedOutTasks.cancelled": NoValues
  "HandedOutTasks.reviewsLabel": NoValues
  "HandedOutTasks.backForReview": { name: unknown }
  "HandedOutTasks.moreToReview": { count: unknown }
  "HandedOutTasks.accept": NoValues
  "HandedOutTasks.sendBack": NoValues
  "HandedOutTasks.sendBackLabel": NoValues
  "HandedOutTasks.sendBackPlaceholder": NoValues
  "HandedOutTasks.waiterName": { name: unknown; title: unknown }
  "DelegationDelivery.paused": NoValues
  "DelegationDelivery.uncertain": NoValues
  "DelegationDelivery.retry": NoValues
  "DelegationDelivery.failed": NoValues
  "DelegationDelivery.markHandled": NoValues
  "DelegationDelivery.markHandledConfirm": NoValues
  "DelegationDelivery.stateChanged": NoValues
  "DelegationDelivery.waitingForDirectory": NoValues
  "DelegationDelivery.waitingForDirectoryCard": NoValues
  "DelegationDelivery.waitingForOwnWriterCard": NoValues
  "DelegationDelivery.writerEditing": { name: unknown; dirs: unknown }
  "ChatDelivery.sending": NoValues
  "ChatDelivery.failedSummary": NoValues
  "ChatDelivery.unconfirmed": NoValues
  "ChatDelivery.details": NoValues
  "ChatDelivery.hideDetails": NoValues
  "ChatDelivery.uncertain": NoValues
  "ChatDelivery.editAndSend": NoValues
  "ChatDelivery.editImagesFull": NoValues
  "ChatDelivery.editStorageUnavailable": NoValues
  "ChatDelivery.recoverQueuedEdit": { message: unknown }
  "ChatDelivery.unlockInput": NoValues
  "ChatDelivery.syncStatus": NoValues
  "ChatDelivery.restoreInput": NoValues
  "ChatDelivery.removeLocal": NoValues
  "ChatDelivery.removeLocalHint": NoValues
  "ChatDelivery.agentGone": NoValues
  "ChatDelivery.alreadyRunning": NoValues
  "ChatDelivery.notSent": NoValues
  "ChatDelivery.requiresNewerCore": NoValues
  "ChatDelivery.taskRetryUpgrade": NoValues
  "ChatDelivery.taskRetrySyncUpgrade": NoValues
  "SourceAutomation.flow": NoValues
  "SourceAutomation.analyze": NoValues
  "SourceAutomation.task": NoValues
  "SourceAutomation.check": NoValues
  "SourceAutomation.pr": NoValues
  "SourceAutomation.findings": NoValues
  "SourceAutomation.agentHint": NoValues
  "SourceAutomation.configure": NoValues
  "SourceAutomation.configureCoordinator": NoValues
  "SourceAutomation.applyCoordinator": NoValues
  "SourceAutomation.limits": NoValues
  "SourceAutomation.perDay": NoValues
  "SourceAutomation.projectsHint": NoValues
  "SourceAutomation.unsaved": NoValues
  "SourceAutomation.view": NoValues
  "SourceAutomation.issues": NoValues
  "SourceAutomation.title": NoValues
  "SourceAutomation.empty": NoValues
  "SourceAutomation.group.working": NoValues
  "SourceAutomation.group.awaiting": NoValues
  "SourceAutomation.group.attention": NoValues
  "SourceAutomation.group.handed": NoValues
  "SourceTaskDraft.start": NoValues
  "SourceTaskDraft.executionPermission": NoValues
  "SourceTaskDraft.executionPermissionHint": NoValues
  "SourceTaskDraft.agentMode": { name: unknown; mode: unknown }
  "SourceTaskDraft.starting": NoValues
  "SourceTaskDraft.running": NoValues
  "SourceTaskDraft.plan": NoValues
  "SourceTaskDraft.edit": NoValues
  "SourceTaskDraft.review": NoValues
  "SourceSettingsSection.connection": NoValues
  "SourceSettingsSection.signedInFromEnvironmentVariables": NoValues
  "SourceSettingsSection.unknownAccount": NoValues
  "SourceSettingsSection.changingThisRequiresSigningInAgainSavedCredentials": NoValues
  "SourceSettingsSection.account": NoValues
  "SourceSettingsSection.syncFailed": { value1: unknown }
  "SourceSettingsSection.signOut": NoValues
  "SourceSettingsSection.signInAgain": NoValues
  "SourceSettingsSection.syncToInbox": NoValues
  "SourceSettingsSection.saving": NoValues
  "SourceSettingsSection.saveSettings": NoValues
  "SourceFix.autoStart": NoValues
  "SourceFix.autoStartHint": NoValues
  "SourceFix.enable": NoValues
  "SourceFix.enableHint": NoValues
  "SourceFix.coordinatorHint": NoValues
  "SourceFix.coordinator": NoValues
  "SourceFix.projects": NoValues
  "SourceFix.openTask": NoValues
  "SourceFix.state.queued": NoValues
  "SourceFix.state.preparing": NoValues
  "SourceFix.state.working": NoValues
  "SourceFix.state.checking": NoValues
  "SourceFix.state.opening-pr": NoValues
  "SourceFix.state.ready": NoValues
  "SourceFix.state.waiting-user": NoValues
  "SourceFix.state.failed": NoValues
  "SourceFix.state.skipped": NoValues
  "SourceFix.state.handed-over": NoValues
  "SourceFix.approveStart": NoValues
  "SourceFix.approveStartHint": NoValues
  "SourceFix.reviewInTask": NoValues
  "SourceFix.approveUpdating": NoValues
  "SourceFix.approveDeliver": NoValues
  "SourceFix.approveRevision": { revision: unknown }
  "SourceFix.approveImagesLeft": { count: number }
  "SourceFix.blankLines": { count: number }
  "SourceFix.blankRun": { count: number }
  "SourceFix.reviewHeading": NoValues
  "SourceFix.reviewDetails": NoValues
  "SourceFix.reviewRunner": NoValues
  "SourceFix.reviewModel": { model: unknown }
  "SourceFix.reviewProvider": { provider: unknown }
  "SourceFix.reviewEmpty": NoValues
  "SourceFix.approveTruncated": NoValues
  "SourceFix.approveMoreCommits": { count: number }
  "SourceFix.approveLoading": NoValues
  "SourceFix.approveComments": { count: number }
  "SourceFix.approveIssueChanged": NoValues
  "SourceFix.approveNoComments": NoValues
  "SourceFix.approvePullChecks": { number: unknown; count: number }
  "SourceFix.approvePullReviews": { number: unknown; count: number }
  "SourceFix.approveSummary": NoValues
  "SourceFix.approveDeliverHint": NoValues
  "AutoInvestigation.title": NoValues
  "AutoInvestigation.hint": NoValues
  "AutoInvestigation.projects": NoValues
  "AutoInvestigation.chooseAgent": NoValues
  "AutoInvestigation.readOnlyHint": NoValues
  "AutoInvestigation.configuredModeHint": NoValues
  "AutoInvestigation.modeHint": NoValues
  "AutoInvestigation.readsAnalysis": NoValues
  "AutoInvestigation.readsAnalysisDescription": NoValues
  "AutoInvestigation.team": { team: unknown; leader: unknown }
  "AutoInvestigation.teamHint": NoValues
  "AutoInvestigation.teamUnavailable": NoValues
  "AutoInvestigation.profileMode": NoValues
  "AutoInvestigation.profileModeHint": NoValues
  "AutoInvestigation.profileReadsHint": NoValues
  "AutoInvestigation.profileUnavailable": NoValues
  "AutoInvestigation.profileGone": NoValues
  "AutoInvestigation.note": NoValues
  "AutoInvestigation.noteHint": NoValues
  "AutoInvestigation.noteReset": NoValues
  "AutoInvestigation.limit": NoValues
  "AutoInvestigation.connectionHint": NoValues
  "AutoInvestigation.today": { count: unknown; limit: unknown; queued: unknown }
  "AutoInvestigation.baseline": NoValues
  "AutoInvestigation.truncated": NoValues
  "AutoInvestigation.dailyLimitReached": NoValues
  "AutoInvestigation.capacity": NoValues
  "AutoInvestigation.agentUnavailable": NoValues
  "AutoInvestigation.agentReadOnlyUnsupported": NoValues
  "AutoInvestigation.providerUnavailable": NoValues
  "AutoInvestigation.quota": NoValues
  "AutoInvestigation.rateLimited": NoValues
  "AutoInvestigation.uncertain": NoValues
  "AutoInvestigation.storageFailed": NoValues
  "AutoInvestigation.userInput": NoValues
  "AutoInvestigation.alreadyHandled": NoValues
  "AutoInvestigation.deleted": NoValues
  "AutoInvestigation.exited": NoValues
  "AutoInvestigation.stopped": NoValues
  "AutoInvestigation.checkSettings": NoValues
  "AutoInvestigation.refresh": NoValues
  "AutoInvestigation.history": NoValues
  "AutoInvestigation.close": NoValues
  "AutoInvestigation.retry": NoValues
  "AutoInvestigation.empty": NoValues
  "AutoInvestigation.openConversation": NoValues
  "AutoInvestigation.cancel": NoValues
  "AutoInvestigation.loading": NoValues
  "AutoInvestigation.more": NoValues
  "AutoInvestigation.saving": NoValues
  "AutoInvestigation.save": NoValues
  "AutoInvestigation.automatic": NoValues
  "AutoInvestigation.status.queued": NoValues
  "AutoInvestigation.status.preparing": NoValues
  "AutoInvestigation.status.running": NoValues
  "AutoInvestigation.status.waiting-user": NoValues
  "AutoInvestigation.status.retry-wait": NoValues
  "AutoInvestigation.status.completed": NoValues
  "AutoInvestigation.awaitingReply": NoValues
  "AutoInvestigation.status.failed": NoValues
  "AutoInvestigation.status.skipped": NoValues
  "AutoInvestigation.status.cancelled": NoValues
  "AutoInvestigation.status.handed-over": NoValues
  "SourceQuestion.asking": NoValues
  "SourceQuestion.waiting": { names: unknown }
  "SourceQuestion.waitingAnyone": NoValues
  "SourceQuestion.view": NoValues
  "SourceQuestion.unattributed": NoValues
  "SourceQuestion.openUpdates": NoValues
  "SourceQuestion.notice": NoValues
  "SourceQuestion.expired": NoValues
  "SourceQuestion.undeliveredNotice": NoValues
  "SourceQuestion.undelivered": NoValues
  "SourceQuestion.review": NoValues
  "SourceQuestion.ask": NoValues
  "SourceQuestion.askHint": NoValues
  "SourceRunStop.done": NoValues
  "SourceRunStop.reassigned": { assignee: unknown }
  "SourceRunStop.other": NoValues
  "SourceRunStop.continue": NoValues
  "SourceRunStop.continueHint": NoValues
  "SourceRunStop.continuing": NoValues
  "SourceRunStop.notice": NoValues
  "SourceRework.cycle": { cycle: unknown }
  "SourceRework.returned": { from: unknown; to: unknown }
  "SourceRework.handbacks": { count: unknown }
  "SourceRework.accepted": NoValues
  "SourceRework.acceptedDone": { status: unknown }
  "SourceRework.acceptedDoneBy": { status: unknown; assignee: unknown }
  "SourceRework.acceptedMerged": NoValues
  "SourceRework.reassigned": { assignee: unknown }
  "SourceRework.cycleLimit": NoValues
  "SourceRework.expired": NoValues
  "SourceRework.pullLimit": NoValues
  "SourceRework.settled": NoValues
  "SourceRework.acceptedNotice": NoValues
  "SourceRework.reworkNotice": NoValues
  "SourceRework.handedBackNotice": NoValues
  "SourceRework.reviewNotedNotice": NoValues
  "SourceRework.returnedElsewhereNotice": NoValues
  "SourceRework.attentionNotice": NoValues
  "SourceRework.endedNotice": NoValues
  "ConversationChat.referencedIssue": NoValues
  "ConversationChat.editMessageTooltip": NoValues
  "ConversationChat.editAndSendTooltip": NoValues
  "ConversationChat.totalTokens": { value1: number | string }
  "ConversationChat.resumedAfterBackgroundCommand": NoValues
  "ConversationChat.resumedAfterSubAgentReturned": NoValues
  "ConversationChat.autoResumed": NoValues
  "ConversationChat.completed": { why: unknown; took: unknown }
  "ConversationChat.interrupted": { why: unknown; took: unknown; value3: unknown }
  "ConversationChat.failed": { why: unknown; took: unknown; value3: unknown }
  "ConversationChat.restarting": NoValues
  "ConversationChat.dismissExitNotice": NoValues
  "ConversationChat.ttfb": { value: unknown }
  "ConversationChat.averageTps": { value: unknown }
  "ConversationChat.tps": { value: unknown }
  "ConversationChat.tpsCoverage": { measured: unknown; total: unknown }
  "ConversationChat.noTpsData": NoValues
  "ConversationChat.requestOutputTokens": { count: number | string }
  "ConversationChat.noMetricData": NoValues
  "ConversationChat.modelRequests": { count: number | string }
  "ConversationChat.modelRequestIndex": { index: unknown }
  "ConversationChat.modelRequestsLabel": NoValues
  "ConversationChat.readOnlyPlanning": NoValues
  "ConversationChat.runningInWorktree": NoValues
  "ConversationChat.attempt": { value1: unknown }
  "ConversationChat.thinking": NoValues
  "ConversationChat.thoughtFor": { value1: unknown }
  "ConversationChat.reasoning": NoValues
  "ConversationChat.loadingChatHistory": NoValues
  "ConversationChat.forkBeforeThisMessageCreateAConversationUp": NoValues
  "ConversationChat.forkHereCreateAConversationThroughThisTurn": NoValues
  "ConversationChat.copyMessage": NoValues
  "ConversationChat.jumpToOriginalQuote": NoValues
  "ConversationChat.handedOffToWithNoAdditionalInstructions": { value1: unknown }
  "ConversationChat.additionalInstructions": NoValues
  "ConversationChat.messageInsertedDuringTheTurn": NoValues
  "ConversationChat.routineRun": { value1: unknown }
  "ConversationChat.scheduledRun": NoValues
  "ConversationChat.expandFullText": NoValues
  "ConversationChat.firstMessageNotSent": { value1: unknown }
  "ConversationChat.contextCompacted": NoValues
  "ConversationChat.stopping": NoValues
  "ConversationChat.stopAndRetry": NoValues
  "ConversationChat.reconnecting": NoValues
  "ConversationChat.reconnectAndRetry": NoValues
  "ConversationChat.workedForS": { value1: unknown }
  "ConversationChat.copyReply": NoValues
  "ConversationChat.thisReply": NoValues
  "ConversationChat.quoteInMainConversation": NoValues
  "ConversationChat.model": { model: unknown }
  "ConversationChat.reasoningEffort": { value1: unknown }
  "ConversationChat.steps": { steps: number | string }
  "ConversationChat.workDetails": NoValues
  "ConversationChat.modifiedFiles": { value1: number | string }
  "ConversationChat.review": NoValues
  "ConversationChat.viewAllProjectChangesInInspector": NoValues
  "ConversationChat.outsideProjectClickToViewThisTurnS": { value1: unknown }
  "ConversationChat.outsideProject": NoValues
  "ConversationChat.new": NoValues
  "ConversationChat.collapseFileList": NoValues
  "ConversationChat.showMoreFiles": { hidden: unknown }
  "ConversationChat.handoff": NoValues
  "ConversationChat.loadEarlierMessages": NoValues
  "ConversationChat.jumpToLatest": { value1: unknown }
  "ConversationChat.withMainContext": NoValues
  "SourceUpdates.title": NoValues
  "SourceUpdates.tab": NoValues
  "SourceUpdates.noPending": NoValues
  "SourceUpdates.pendingComment": NoValues
  "SourceUpdates.newComments": { count: unknown }
  "SourceUpdates.pending": { count: unknown }
  "SourceUpdates.sendTask": NoValues
  "SourceUpdates.continue": NoValues
  "SourceUpdates.paused": NoValues
  "SourceUpdates.watch": NoValues
  "SourceUpdates.refresh": NoValues
  "SourceUpdates.allowReplies": NoValues
  "SourceUpdates.repliesAllowed": NoValues
  "SourceUpdates.allowRepliesConfirm": { name: unknown }
  "SourceUpdates.allowRepliesButton": NoValues
  "SourceUpdates.upgradePlugin": NoValues
  "SourceUpdates.loadFailed": NoValues
  "SourceUpdates.loading": NoValues
  "SourceUpdates.older": NoValues
  "SourceUpdates.empty": NoValues
  "SourceUpdates.unknownAuthor": NoValues
  "SourceUpdates.original": NoValues
  "SourceUpdates.comment": NoValues
  "SourceUpdates.truncated": NoValues
  "SourceUpdates.batch": { count: unknown }
  "SourceUpdates.delivery.prepared": NoValues
  "SourceUpdates.delivery.queued": NoValues
  "SourceUpdates.delivery.held": NoValues
  "SourceUpdates.delivery.submitted": NoValues
  "SourceUpdates.delivery.cancelled": NoValues
  "SourceUpdates.delivery.failed": NoValues
  "SourceUpdates.delivery.uncertain": NoValues
  "SourceUpdates.retry": NoValues
  "SourceUpdates.textOnly": NoValues
  "SourceWriteback.title": { source: unknown }
  "SourceWriteback.current": { status: unknown }
  "SourceWriteback.changeStatus": NoValues
  "SourceWriteback.noMoves": NoValues
  "SourceWriteback.apply": NoValues
  "SourceWriteback.cancel": NoValues
  "SourceWriteback.writeComment": NoValues
  "SourceWriteback.comment": NoValues
  "SourceWriteback.publicHint": { source: unknown }
  "SourceWriteback.post": NoValues
  "SourceWriteback.report": { time: unknown }
  "SourceWriteback.retry": NoValues
  "SourceWriteback.statusTo": { status: unknown }
  "SourceWriteback.commented": NoValues
  "SourceWriteback.commentedText": { text: unknown }
  "SourceWriteback.open": NoValues
  "SourceWriteback.trigger.manual": NoValues
  "SourceWriteback.purpose.question": NoValues
  "SourceWriteback.trigger.start": NoValues
  "SourceWriteback.trigger.review": NoValues
  "SourceWriteback.trigger.done": NoValues
  "SourceWriteback.state.pending": NoValues
  "SourceWriteback.state.sent": NoValues
  "SourceWriteback.state.skipped": NoValues
  "SourceWriteback.state.failed": NoValues
  "SourceWriteback.state.uncertain": NoValues
  "SourceWriteback.rules": NoValues
  "SourceWriteback.namesHint": NoValues
  "SourceWriteback.keepStatus": NoValues
  "SourceWriteback.customStatus": NoValues
  "SourceWriteback.postSummaryAlone": NoValues
  "SourceWriteback.onStart": NoValues
  "SourceWriteback.onReview": NoValues
  "SourceWriteback.onDone": NoValues
  "SourceWriteback.doneHint": NoValues
  "SourceWriteback.staleStatus": NoValues
  "SourceWriteback.ownershipHint": NoValues
  "SourceWriteback.dryRun": NoValues
  "SourceWriteback.sharedCounts": NoValues
  "SourceWriteback.askOnIssue": NoValues
  "SourceWriteback.askOnIssueHint": NoValues
  "SourceWriteback.asking": NoValues
  "SourceWriteback.responders": NoValues
  "SourceWriteback.respondersHint": NoValues
  "SourceWriteback.responderId": NoValues
  "SourceWriteback.responderName": NoValues
  "SourceWriteback.addResponder": NoValues
  "SourceWriteback.removeResponder": { name: unknown }
  "SourceWriteback.byTypeHint": NoValues
  "SourceWriteback.unconfigured": NoValues
  "SourceWriteback.noActions": NoValues
  "SourceWriteback.configured": NoValues
  "SourceWriteback.closingOptions": NoValues
  "SourceWriteback.advanced": NoValues
  "SourceWriteback.copyFrom": NoValues
  "SourceWriteback.pickCopy": NoValues
  "SourceWriteback.noTypes": NoValues
  "SourceWriteback.upgradeCore": NoValues
  "SourceWriteback.laneMode": { type: unknown }
  "SourceWriteback.laneOn": NoValues
  "SourceWriteback.laneOff": NoValues
  "SourceWriteback.planned": NoValues
  "SourceWriteback.guard.unknown": NoValues
  "SourceWriteback.guard.unassigned": NoValues
  "SourceWriteback.preview.start": NoValues
  "SourceWriteback.preview.review": NoValues
  "SourceWriteback.preview.done": NoValues
  "SourceWriteback.planTitle.start": NoValues
  "SourceWriteback.planTitle.review": NoValues
  "SourceWriteback.planTitle.done": NoValues
  "SourceWriteback.planDryRun": NoValues
  "SourceWriteback.planOff": NoValues
  "SourceWriteback.planNothing": NoValues
  "SourceWriteback.planComment": NoValues
  "SourceWriteback.planWill": NoValues
  "SourceWriteback.planWillNot": NoValues
  "SourceWriteback.ownership.sole": NoValues
  "SourceWriteback.ownership.unassigned": NoValues
  "SourceWriteback.ownership.shared": NoValues
  "SourceWriteback.ownership.other": NoValues
  "SourceWriteback.ownership.unknown": NoValues
  "SourceWriteback.outcome.delivered": NoValues
  "SourceWriteback.outcome.answered": NoValues
  "SourceWriteback.outcome.needs_input": NoValues
  "SourceWriteback.outcome.blocked": NoValues
  "SourceWriteback.postSummary": NoValues
  "SourceWriteback.guidance": NoValues
  "SourceWriteback.guidancePlaceholder": NoValues
  "SourceWriteback.guidanceHint": NoValues
  "SourceWriteback.save": NoValues
  "SourceWriteback.saving": NoValues
  "FileQuotes.addFileToConversation": NoValues
  "FileQuotes.addSelectionToConversation": NoValues
  "FileQuotes.addToConversation": NoValues
  "FileQuotes.commentOnSelection": NoValues
  "FileQuotes.optionalComment": NoValues
  "ChatVisualization.title": NoValues
  "ChatVisualization.adjust": NoValues
  "ChatVisualization.expand": NoValues
  "ChatVisualization.collapse": NoValues
  "ChatVisualization.unavailable": NoValues
  "ChatVisualization.timeout": NoValues
  "ChatVisualization.runtimeError": NoValues
  "ChatVisualization.upgrade": NoValues
  "ChatVisualization.sendPrompt": NoValues
  "ChatPreview.outside": NoValues
  "ChatPreview.allowFile": NoValues
  "ChatPreview.confirmFile": { path: unknown }
  "PluginPage.loading": NoValues
  "PluginPage.failed": { message: unknown }
  "PluginPage.unavailable": NoValues
  "PluginPage.retry": NoValues
  "PluginPage.heldInBackground": NoValues
  "ProjectIconStyle.label": NoValues
  "ProjectIconStyle.auto": NoValues
  "ProjectIconStyle.letters": NoValues
  "ProjectIconStyle.folder": NoValues
  "ProjectColor.label": NoValues
  "ProjectColor.default": NoValues
  "ProjectColor.color.blue": NoValues
  "ProjectColor.color.green": NoValues
  "ProjectColor.color.teal": NoValues
  "ProjectColor.color.yellow": NoValues
  "ProjectColor.color.orange": NoValues
  "ProjectColor.color.red": NoValues
  "ProjectColor.color.pink": NoValues
  "ProjectColor.color.purple": NoValues
  "MarkdownTheme.communityAvailable": NoValues
  "MarkdownTheme.contribute": NoValues
  "MarkdownTheme.update": NoValues
  "MarkdownTheme.useInstalled": NoValues
  "MarkdownTheme.updateConfirm": { name: unknown; version: unknown }
  "MarkdownTheme.lightPreview": { name: unknown }
  "MarkdownTheme.darkPreview": { name: unknown }
  "MarkdownTheme.reading": NoValues
  "MarkdownTheme.readingHint": NoValues
  "MarkdownTheme.adjustReading": NoValues
  "MarkdownTheme.lineHeightHint": NoValues
  "MarkdownTheme.title": NoValues
  "MarkdownTheme.library": NoValues
  "MarkdownTheme.community": NoValues
  "MarkdownTheme.custom": NoValues
  "MarkdownTheme.create": NoValues
  "MarkdownTheme.newName": NoValues
  "MarkdownTheme.import": NoValues
  "MarkdownTheme.export": NoValues
  "MarkdownTheme.install": NoValues
  "MarkdownTheme.preview": NoValues
  "MarkdownTheme.source": NoValues
  "MarkdownTheme.name": NoValues
  "MarkdownTheme.author": NoValues
  "MarkdownTheme.summary": NoValues
  "MarkdownTheme.base": NoValues
  "MarkdownTheme.spacing": NoValues
  "MarkdownTheme.primary": NoValues
  "MarkdownTheme.save": NoValues
  "MarkdownTheme.cancel": NoValues
  "MarkdownTheme.remove": NoValues
  "MarkdownTheme.removeConfirm": { name: unknown }
  "MarkdownTheme.saved": NoValues
  "MarkdownTheme.libraryFull": { count: unknown }
  "MarkdownTheme.importError": NoValues
  "MarkdownTheme.communityHint": NoValues
  "MarkdownTheme.draftHint": NoValues
  "MarkdownTheme.cssHint": NoValues
  "MarkdownTheme.cssError": { reason: unknown }
  "MarkdownTheme.invalidFields": NoValues
  "MarkdownTheme.description": NoValues
  "MarkdownTheme.default": NoValues
  "MarkdownTheme.defaultDescription": NoValues
  "MarkdownTheme.sunset": NoValues
  "MarkdownTheme.sunsetDescription": NoValues
  "MarkdownTheme.ocean": NoValues
  "MarkdownTheme.oceanDescription": NoValues
  "MarkdownTheme.neon": NoValues
  "MarkdownTheme.neonDescription": NoValues
  "MarkdownTheme.newsprint": NoValues
  "MarkdownTheme.newsprintDescription": NoValues
  "MarkdownTheme.quiet": NoValues
  "MarkdownTheme.quietDescription": NoValues
  "MarkdownTheme.previewHint": NoValues
  "MarkdownTheme.sample": NoValues
  "BrowserDownloads.title": NoValues
  "BrowserDownloads.session": NoValues
  "BrowserDownloads.empty": NoValues
  "BrowserDownloads.downloading": NoValues
  "BrowserDownloads.paused": NoValues
  "BrowserDownloads.completed": NoValues
  "BrowserDownloads.cancelled": NoValues
  "BrowserDownloads.interrupted": NoValues
  "BrowserDownloads.reveal": NoValues
  "BrowserDownloads.progress": { name: unknown }
  "chatTools.upload": NoValues
  "chatTools.downloads": NoValues
  "chatTools.command": NoValues
  "chatTools.monitor": NoValues
  "chatTools.read": NoValues
  "chatTools.viewImage": NoValues
  "chatTools.generateImage": NoValues
  "chatTools.write": NoValues
  "chatTools.edit": NoValues
  "chatTools.editNotebook": NoValues
  "chatTools.modifyFiles": NoValues
  "chatTools.mcpTool": NoValues
  "chatTools.search": NoValues
  "chatTools.findFiles": NoValues
  "chatTools.readPage": NoValues
  "chatTools.searchWeb": NoValues
  "chatTools.subAgent": NoValues
  "chatTools.toDos": NoValues
  "chatTools.plan": NoValues
  "chatTools.openWebsite": NoValues
  "chatTools.deleteFile": NoValues
  "chatTools.moveFile": NoValues
  "chatTools.thinking": NoValues
  "chatTools.openPage": NoValues
  "chatTools.pageSnapshot": NoValues
  "chatTools.screenshot": NoValues
  "chatTools.click": NoValues
  "chatTools.type": NoValues
  "chatTools.pressKey": NoValues
  "chatTools.hover": NoValues
  "chatTools.scroll": NoValues
  "chatTools.select": NoValues
  "chatTools.wait": NoValues
  "chatTools.tabs": NoValues
  "chatTools.console": NoValues
  "chatTools.runInTerminal": NoValues
  "chatTools.readTerminal": NoValues
  "chatTools.stopTerminal": NoValues
  "chatTools.listToDos": NoValues
  "chatTools.addToDo": NoValues
  "chatTools.completeToDo": NoValues
  "chatTools.preview": NoValues
  "chatTools.viewAntumiRecords": NoValues
  "chatTools.readAntumiRecords": NoValues
  "chatTools.readFiles": { count: number | string }
  "chatTools.searchedTimes": { count: number | string }
  "chatTools.ranCommands": { count: number | string }
  "chatTools.readPages": { count: number | string }
  "chatTools.usedBrowserTimes": { count: number | string }
  "chatTools.times": { value1: unknown; count: number | string }
  "chatTools.s": { value1: unknown }
  "chatTools.s_98": { seconds: unknown }
  "chatTools.mS": { minutes: unknown; value2: unknown }
  "chatTools.min": { minutes: unknown }
  "chatTools.hM": { value1: unknown; value2: unknown }
  "chatTools.h": { value1: unknown }
  "chatTools.findBookmarks": NoValues
  "KeyboardShortcuts.count": { count: unknown }
  "KeyboardShortcuts.sidebar": NoValues
  "KeyboardShortcuts.title": NoValues
  "KeyboardShortcuts.description": NoValues
  "KeyboardShortcuts.newTask": NoValues
  "KeyboardShortcuts.quickAddTask": NoValues
  "KeyboardShortcuts.quickAddSubmit": NoValues
  "KeyboardShortcuts.quickAddExpand": NoValues
  "KeyboardShortcuts.openSettings": NoValues
  "KeyboardShortcuts.toggleSplit": NoValues
  "KeyboardShortcuts.focusLeft": NoValues
  "KeyboardShortcuts.focusRight": NoValues
  "KeyboardShortcuts.toggleHelper": NoValues
  "KeyboardShortcuts.sendMessage": NoValues
  "KeyboardShortcuts.steerMessage": NoValues
  "KeyboardShortcuts.sendNewConversation": NoValues
  "KeyboardShortcuts.acceptSuggestion": NoValues
  "KeyboardShortcuts.interruptTurn": NoValues
  "KeyboardShortcuts.findContent": NoValues
  "KeyboardShortcuts.findNext": NoValues
  "KeyboardShortcuts.findPrevious": NoValues
  "KeyboardShortcuts.searchEverything": NoValues
  "KeyboardShortcuts.saveFile": NoValues
  "KeyboardShortcuts.submitForm": NoValues
  "KeyboardShortcuts.groupApp": NoValues
  "KeyboardShortcuts.groupTasks": NoValues
  "KeyboardShortcuts.groupConversations": NoValues
  "KeyboardShortcuts.groupChat": NoValues
  "KeyboardShortcuts.groupFiles": NoValues
  "KeyboardShortcuts.groupPanels": NoValues
  "KeyboardShortcuts.groupForms": NoValues
  "KeyboardShortcuts.groupEditing": NoValues
  "KeyboardShortcuts.scopeApp": NoValues
  "KeyboardShortcuts.scopeBoard": NoValues
  "KeyboardShortcuts.scopeQuickAdd": NoValues
  "KeyboardShortcuts.scopeComposer": NoValues
  "KeyboardShortcuts.scopeContent": NoValues
  "KeyboardShortcuts.scopeFile": NoValues
  "KeyboardShortcuts.scopeDiff": NoValues
  "KeyboardShortcuts.scopeForm": NoValues
  "KeyboardShortcuts.copy": NoValues
  "KeyboardShortcuts.cut": NoValues
  "KeyboardShortcuts.paste": NoValues
  "KeyboardShortcuts.undo": NoValues
  "KeyboardShortcuts.redo": NoValues
  "KeyboardShortcuts.newline": NoValues
  "KeyboardShortcuts.dismiss": NoValues
  "KeyboardShortcuts.menuNavigation": NoValues
  "KeyboardShortcuts.terminalInterrupt": NoValues
  "KeyboardShortcuts.nativeEditing": NoValues
  "KeyboardShortcuts.files": NoValues
  "KeyboardShortcuts.terminal": NoValues
  "KeyboardShortcuts.browser": NoValues
  "KeyboardShortcuts.git": NoValues
  "KeyboardShortcuts.search": NoValues
  "KeyboardShortcuts.resetAll": NoValues
  "KeyboardShortcuts.hint": NoValues
  "KeyboardShortcuts.conflict": { action: unknown }
  "KeyboardShortcuts.reserved": NoValues
  "KeyboardShortcuts.disabled": NoValues
  "KeyboardShortcuts.default": { keys: unknown }
  "KeyboardShortcuts.modify": { action: unknown }
  "KeyboardShortcuts.recording": NoValues
  "KeyboardShortcuts.disable": NoValues
  "KeyboardShortcuts.reset": NoValues
  "KeyboardShortcuts.noResults": NoValues
  "KeyboardShortcuts.recordingHint": { action: unknown }
  "KeyboardShortcuts.cancel": NoValues
  "KeyboardShortcuts.voiceInput": NoValues
  "MessageEdit.forkInstead": { reason: unknown }
  "MessageEdit.forkHandoff": { reason: unknown }
  "MessageEdit.fork": NoValues
  "ConversationView.paneLabel": { number: unknown; active: unknown }
  "ConversationView.forkedFrom": { value1: unknown }
  "ConversationView.forkedFromADeletedConversation": NoValues
  "ConversationView.inspectorToDos": { todoLeft: unknown }
  "ConversationView.viewChanges": NoValues
  "ConversationView.viewPlan": NoValues
  "ConversationView.viewRawData": NoValues
  "ConversationView.pane": { value1: unknown; value2: unknown }
  "ConversationView.conversation": { value1: unknown }
  "ConversationView.active": NoValues
  "ConversationView.clickToRename": { value1: unknown }
  "ConversationView.investigate": { value1: unknown; value2: unknown }
  "ConversationView.fromRoutine": { value1: unknown; value2: unknown }
  "ConversationView.backToRoutine": NoValues
  "ConversationView.memberOfGroupChat": { value1: unknown; value2: unknown }
  "ConversationView.messagesSentHereGoOnlyToThisMember": NoValues
  "ConversationView.backToGroupChat": NoValues
  "ConversationView.startABlankConversationWithTheCurrentConfiguration": NoValues
  "ConversationView.inspectorToDos_739": { todoLeft: unknown }
  "ConversationView.inspector": NoValues
  "ConversationView.collapseInspector": NoValues
  "ConversationView.helperNeedsYourResponse": NoValues
  "ConversationView.closeThisPane": NoValues
  "ConversationView.releaseToOpenInARightSplitPane": NoValues
  "composerPlaceholder.interruptKey": { keys: unknown }
  "composerPlaceholder.workingWithKeys": { interrupt: unknown }
  "composerPlaceholder.queueWithKeys": { awaiting: string; send: unknown; steer: unknown; interrupt: unknown }
  "composerPlaceholder.queueKey": { keys: unknown }
  "composerPlaceholder.steerKey": { keys: unknown }
  "composerPlaceholder.interruptSendKey": { keys: unknown }
  "composerPlaceholder.answerTheRequestAboveFirst": NoValues
  "SearchPalette.label": NoValues
  "SearchPalette.placeholder": NoValues
  "SearchPalette.all": NoValues
  "SearchPalette.conversations": NoValues
  "SearchPalette.tasks": NoValues
  "SearchPalette.agents": NoValues
  "SearchPalette.files": NoValues
  "SearchPalette.recent": NoValues
  "SearchPalette.noMatches": NoValues
  "SearchPalette.hint": NoValues
  "SearchPalette.commands": NoValues
  "antumiTools.profileList": NoValues
  "antumiTools.profileCreate": NoValues
  "antumiTools.profileUpdate": NoValues
  "antumiTools.squadList": NoValues
  "antumiTools.squadCreate": NoValues
  "antumiTools.squadUpdate": NoValues
  "antumiTools.scheduleList": NoValues
  "antumiTools.scheduleCreate": NoValues
  "antumiTools.scheduleUpdate": NoValues
  "antumiTools.routineList": NoValues
  "antumiTools.routineCreate": NoValues
  "antumiTools.routineUpdate": NoValues
  "antumiTools.skillList": NoValues
  "antumiTools.skillSearch": NoValues
  "antumiTools.skillInstall": NoValues
  "antumiTools.skillSetActivation": NoValues
  "antumiTools.commandList": NoValues
  "antumiTools.commandCreate": NoValues
  "antumiTools.commandUpdate": NoValues
  "antumiTools.agentList": NoValues
  "antumiTools.agentDispatch": NoValues
  "antumiTools.agentStatus": NoValues
  "antumiTools.agentCancel": NoValues
  "antumiTools.agentResume": NoValues
  "antumiTools.agentSteer": NoValues
  "antumiTools.agentReply": NoValues
  "antumiTools.agentAskCaller": NoValues
  "antumiTools.taskDispatch": NoValues
  "antumiTools.taskStatus": NoValues
  "antumiTools.taskMessage": NoValues
  "antumiTools.taskCancel": NoValues
  "antumiTools.workList": NoValues
  "antumiTools.squadRoster": NoValues
  "antumiTools.squadDispatch": NoValues
  "antumiTools.squadSteer": NoValues
  "antumiTools.squadFinish": NoValues
  "antumiTools.resultCount": { count: number | string }
  "antumiTools.pullRequestStatus": NoValues
  "antumiTools.pullRequestCreate": NoValues
  "ChatCommandSettings.emptyTitle": NoValues
  "ChatCommandSettings.emptyHint": NoValues
  "ChatCommandSettings.startFromExample": NoValues
  "ChatCommandSettings.exampleHint": NoValues
  "ChatCommandSettings.reviewTitle": NoValues
  "ChatCommandSettings.summaryTitle": NoValues
  "ChatCommandSettings.reviewPrompt": { args: unknown }
  "ChatCommandSettings.summaryPrompt": { args: unknown }
  "ChatCommandSettings.filter": NoValues
  "ChatCommandSettings.count": { count: unknown; total: unknown }
  "ChatCommandSettings.pinnedCount": { count: unknown; max: unknown }
  "ChatCommandSettings.pin": NoValues
  "ChatCommandSettings.pinned": NoValues
  "ChatCommandSettings.pinHint": NoValues
  "ChatCommandSettings.unpinHint": NoValues
  "ChatCommandSettings.pinsFull": { max: unknown }
  "ChatCommandSettings.noMatches": NoValues
  "ChatCommandSettings.deleteNamed": { name: unknown }
  "ChatCommandSettings.name": NoValues
  "ChatCommandSettings.useLettersNumbersStartingWithALetterOr": NoValues
  "ChatCommandSettings.description": NoValues
  "ChatCommandSettings.optionalShownInTheCommandList": NoValues
  "ChatCommandSettings.prompt": NoValues
  "ChatCommandSettings.forExampleFindWhyFailedFixItAnd": { CHAT_COMMAND_ARGUMENTS: unknown }
  "ChatCommandSettings.expandsIntoTheComposerForEditingBeforeSending": { CHAT_COMMAND_ARGUMENTS: unknown }
  "ChatCommandSettings.showInConversations": NoValues
  "ChatCommandSettings.allConversations": NoValues
  "ChatCommandSettings.only": { value1: unknown; project: unknown }
  "ChatCommandSettings.cancel": NoValues
  "ChatCommandSettings.save": { value1: unknown }
  "ChatCommandSettings.delete": NoValues
  "ChatCommandSettings.connectToAntumiCoreToView": NoValues
  "ChatCommandSettings.newCommand": NoValues
  "ChatPinnedCommands.fillsTheInput": NoValues
  "ChatPinnedCommands.sendsAtOnce": NoValues
  "ChatPinnedCommands.more": NoValues
  "SkillsSettingsSection.emptyTitle": NoValues
  "SkillsSettingsSection.importFolder": NoValues
  "SkillsSettingsSection.chooseSkillFolder": NoValues
  "SkillsSettingsSection.folderHint": NoValues
  "SkillsSettingsSection.folderUnreadable": NoValues
  "SkillsSettingsSection.invalidFolder": NoValues
  "SkillsSettingsSection.localTab": NoValues
  "SkillsSettingsSection.localIntro": NoValues
  "SkillsSettingsSection.localRefresh": NoValues
  "SkillsSettingsSection.localLoading": NoValues
  "SkillsSettingsSection.localEmpty": NoValues
  "SkillsSettingsSection.localCount": { count: unknown }
  "SkillsSettingsSection.localLoadedBy": { value1: unknown }
  "SkillsSettingsSection.localSameName": { value1: unknown; value2: unknown }
  "SkillsSettingsSection.emptyHint": NoValues
  "SkillsSettingsSection.filterInstalled": NoValues
  "SkillsSettingsSection.filteredCount": { count: unknown; total: unknown }
  "SkillsSettingsSection.activationHelp": NoValues
  "SkillsSettingsSection.detailsAndMaintenance": NoValues
  "SkillsSettingsSection.installSafety": NoValues
  "SkillsSettingsSection.activationMode": NoValues
  "SkillsSettingsSection.enableAll": NoValues
  "SkillsSettingsSection.selectSkills": NoValues
  "SkillsSettingsSection.agentScope": NoValues
  "SkillsSettingsSection.allCompatibleAgents": NoValues
  "SkillsSettingsSection.specificAgents": NoValues
  "SkillsSettingsSection.selectAll": NoValues
  "SkillsSettingsSection.futureAgents": NoValues
  "SkillsSettingsSection.unsupported": NoValues
  "SkillsSettingsSection.noAgents": NoValues
  "SkillsSettingsSection.skills": NoValues
  "SkillsSettingsSection.conflicts": NoValues
  "SkillsSettingsSection.manageSource": { name: unknown }
  "SkillsSettingsSection.activationTiming": NoValues
  "SkillsSettingsSection.enabledCount": { count: unknown; total: unknown }
  "SkillsSettingsSection.configure": NoValues
  "SkillsSettingsSection.specificAgentCount": { count: unknown }
  "SkillsSettingsSection.legacyActivation": NoValues
  "SkillsSettingsSection.updatePreview": NoValues
  "SkillsSettingsSection.added": NoValues
  "SkillsSettingsSection.removed": NoValues
  "SkillsSettingsSection.changed": NoValues
  "SkillsSettingsSection.updateAllHint": NoValues
  "SkillsSettingsSection.updateSelectedHint": NoValues
  "SkillsSettingsSection.confirmUnavailable": { names: unknown }
  "SkillsSettingsSection.noReadme": NoValues
  "SkillsSettingsSection.removeAgentsUsingItLoseTheseSkillsAt": { value1: unknown }
  "SkillsSettingsSection.checkForUpdates": NoValues
  "SkillsSettingsSection.rollBackTo": { value1: unknown }
  "SkillsSettingsSection.alreadyUpToDate": NoValues
  "SkillsSettingsSection.needsGit": NoValues
  "SkillsSettingsSection.installing": NoValues
  "SkillsSettingsSection.pinnedToTheInstalledCommitPreviewChangesBefore": NoValues
  "SkillsSettingsSection.supported": { value1: unknown }
  "SkillsSettingsSection.notSupportedYet": { value1: unknown }
  "SkillsSettingsSection.installed": { value1: unknown }
  "SkillsSettingsSection.installFromAnotherRepository": NoValues
  "SkillsSettingsSection.searchTheSkillMarket": NoValues
  "SkillsSettingsSection.searchSkillsShPlaceholder": NoValues
  "SkillsSettingsSection.search": NoValues
  "SkillsSettingsSection.searching": NoValues
  "SkillsSettingsSection.noMatchingSkillsFound": NoValues
  "SkillsSettingsSection.installsCount": { value1: unknown }
  "SkillsSettingsSection.resultsFromSkillsShInstallsTheWholeRepository": NoValues
  "SkillsSettingsSection.repositoryUrl": NoValues
  "SkillsSettingsSection.onlyHttpsUrlsTheRepositoryMustContainSkills": NoValues
  "SkillsSettingsSection.fromPlugin": { name: unknown }
  "McpSettingsSection.emptyTitle": NoValues
  "McpSettingsSection.emptyHint": NoValues
  "McpSettingsSection.enabled": NoValues
  "McpSettingsSection.disabled": NoValues
  "McpSettingsSection.notTested": NoValues
  "McpSettingsSection.probeUnavailable": NoValues
  "McpSettingsSection.serverCount": { count: unknown; enabled: unknown }
  "McpSettingsSection.sharingHelp": NoValues
  "McpSettingsSection.editServer": { name: unknown }
  "McpSettingsSection.importFailed": NoValues
  "McpSettingsSection.noImportTitle": NoValues
  "McpSettingsSection.invalidJson": NoValues
  "McpSettingsSection.noServersFound": NoValues
  "McpSettingsSection.neitherCommandNorUrlSpecified": NoValues
  "McpSettingsSection.environmentVariables": NoValues
  "McpSettingsSection.requestHeaders": NoValues
  "McpSettingsSection.pasteJsonToFillFields": NoValues
  "McpSettingsSection.fill": NoValues
  "McpSettingsSection.useLowercaseLettersNumbersStartingWithALetter": NoValues
  "McpSettingsSection.agentToolNamesIncludeThisNameEG": NoValues
  "McpSettingsSection.type": NoValues
  "McpSettingsSection.localCommand": NoValues
  "McpSettingsSection.remoteUrl": NoValues
  "McpSettingsSection.onePerLinePassedDirectlyWithoutAShell": NoValues
  "McpSettingsSection.workingDirectory": NoValues
  "McpSettingsSection.optionalAbsolutePathDefaultsToTheConversationS": NoValues
  "McpSettingsSection.streamableHttpPlainHttpSendsHeadersInTheClear": NoValues
  "McpSettingsSection.name": { kind: string }
  "McpSettingsSection.alreadySetLeaveEmptyToKeep": NoValues
  "McpSettingsSection.value": NoValues
  "McpSettingsSection.valueFor": { value1: unknown }
  "McpSettingsSection.add": { kind: string }
  "McpSettingsSection.valuesAreStoredOnlyInAntumiSLocal": NoValues
  "McpSettingsSection.shareWithAgents": NoValues
  "McpSettingsSection.saving": NoValues
  "McpSettingsSection.saveAndTest": NoValues
  "McpSettingsSection.connectingFirstUseOfNpxUvxMayRequire": NoValues
  "McpSettingsSection.connectionFailed": { value1: unknown }
  "McpSettingsSection.connectedTools": { value1: number | string; value2: unknown }
  "McpSettingsSection.sharedWith": { value1: unknown }
  "McpSettingsSection.notSharedWithAnyAgent": NoValues
  "McpSettingsSection.testConnection": NoValues
  "McpSettingsSection.afterDeletionAgentsLoseTheseToolsAtTheir": NoValues
  "McpSettingsSection.confirmDeletion": NoValues
  "McpSettingsSection.codexConfigToml": NoValues
  "McpSettingsSection.readingAgentConfigurations": NoValues
  "McpSettingsSection.noMcpServersInAnyAgentSUser": NoValues
  "McpSettingsSection.aServerWithThisNameAlreadyExistsIn": NoValues
  "McpSettingsSection.import": { value1: unknown }
  "McpSettingsSection.nameForInAntumi": { value1: unknown }
  "McpSettingsSection.notSharedBackToItsOriginalAgentIt": NoValues
  "McpSettingsSection.importing": NoValues
  "McpSettingsSection.import_1237": { value1: unknown }
  "McpSettingsSection.agentConfigurationsStayUntouchedAndTheirExistingServers": NoValues
  "McpSettingsSection.importFromClaudeCodexCursor": NoValues
  "McpSettingsSection.addServer": NoValues
  "SettingsPage.quotaAuthExpired": NoValues
  "SettingsPage.quotaRefreshFailed": NoValues
  "SettingsPage.quotaKeyRejected": NoValues
  "SettingsPage.quotaDisplay": NoValues
  "SettingsPage.quotaAgents": NoValues
  "SettingsPage.quotaAgentsHint": NoValues
  "SettingsPage.quotaBarHidden": NoValues
  "SettingsPage.quotaEmptyHint": NoValues
  "SettingsPage.manageNamedAccount": { name: unknown }
  "SettingsPage.accountsLoading": NoValues
  "SettingsPage.accountsLoadingHint": NoValues
  "SettingsPage.accountsDisconnected": NoValues
  "SettingsPage.accountCount": { count: unknown }
  "SettingsPage.accountEmptyHint": NoValues
  "SettingsPage.noAccountAgents": NoValues
  "SettingsPage.noAccountAgentsHint": NoValues
  "SettingsPage.viewAgents": NoValues
  "SettingsPage.accountSwitchingHelp": NoValues
  "SettingsPage.backToProviders": NoValues
  "SettingsPage.providersDisconnected": NoValues
  "SettingsPage.providerGetStarted": NoValues
  "SettingsPage.providerEmptyHint": NoValues
  "SettingsPage.providerCustomAdd": NoValues
  "SettingsPage.providerChoosePlan": NoValues
  "SettingsPage.providerAccountAlternative": NoValues
  "SettingsPage.providerAccountHint": NoValues
  "SettingsPage.automationLoadFailed": NoValues
  "SettingsPage.automationLoading": NoValues
  "SettingsPage.automationNoAccounts": NoValues
  "SettingsPage.previewCodeTitle": NoValues
  "SettingsPage.appearanceSections": NoValues
  "SettingsPage.compareDefaults": NoValues
  "SettingsPage.showCurrent": NoValues
  "SettingsPage.comparingDefaults": NoValues
  "SettingsPage.customizedCount": { count: unknown }
  "SettingsPage.usingDefaults": NoValues
  "SettingsPage.resetGroup": NoValues
  "SettingsPage.livePreview": NoValues
  "SettingsPage.sample": NoValues
  "SettingsPage.previewPrompt": NoValues
  "SettingsPage.previewWork": NoValues
  "SettingsPage.previewWorkDetail": NoValues
  "SettingsPage.previewAnswer": NoValues
  "SettingsPage.previewReply": NoValues
  "SettingsPage.previewTerminal": NoValues
  "SettingsPage.previewHint": NoValues
  "SettingsPage.clearSearch": NoValues
  "SettingsPage.theme": NoValues
  "SettingsPage.alwaysAllowedSites": NoValues
  "SettingsPage.alwaysAllowedSitesDescription": NoValues
  "SettingsPage.noAlwaysAllowedSites": NoValues
  "SettingsPage.siteAllowedAgo": { ago: unknown }
  "SettingsPage.removeSite": NoValues
  "SettingsPage.colors": NoValues
  "SettingsPage.withSystemSelectedFollowsTheSystemSLight": NoValues
  "SettingsPage.system": NoValues
  "SettingsPage.light": NoValues
  "SettingsPage.dark": NoValues
  "SettingsPage.palette": NoValues
  "SettingsPage.colorsForTheEntireInterfaceWithLightAnd": NoValues
  "SettingsPage.chat": NoValues
  "SettingsPage.fontSize": NoValues
  "SettingsPage.textSizeForMessagesWorkDetailsAndComposer": NoValues
  "SettingsPage.chatFontSize": NoValues
  "SettingsPage.font": NoValues
  "SettingsPage.serifChangesProseOnlyLeavingCodeUnchanged": NoValues
  "SettingsPage.chineseFont": NoValues
  "SettingsPage.chineseTextInChatUsesThisFontEnglish": NoValues
  "SettingsPage.chooseChineseChatFont": NoValues
  "SettingsPage.pageWidth": NoValues
  "SettingsPage.maximumMessageAndComposerWidthNarrow800pxMedium": NoValues
  "SettingsPage.narrow": NoValues
  "SettingsPage.medium": NoValues
  "SettingsPage.fullWidth": NoValues
  "SettingsPage.foldCompletedTurns": NoValues
  "SettingsPage.foldReasoningCommandsAndInterimRepliesUnderWorked": NoValues
  "SettingsPage.terminalAndCode": NoValues
  "SettingsPage.codeFont": NoValues
  "SettingsPage.fontForTerminalsCodeBlocksChangesAndFile": NoValues
  "SettingsPage.chineseCodeFont": NoValues
  "SettingsPage.fallbackForChineseInTerminalsCodeAndPreviews": NoValues
  "SettingsPage.chooseChineseCodeFont": NoValues
  "SettingsPage.terminalFontSize": NoValues
  "SettingsPage.appliesImmediatelyToOpenTerminals": NoValues
  "SettingsPage.terminalLineHeight": NoValues
  "SettingsPage.multiplierOfTheFontSOwnLineHeight": NoValues
  "SettingsPage.coloredPrompt": NoValues
  "SettingsPage.forZshWithoutACustomPromptUseColors": NoValues
  "SettingsPage.systemNotifications": NoValues
  "SettingsPage.whenTheWindowIsInTheBackgroundNotify": NoValues
  "SettingsPage.islandLabel": NoValues
  "SettingsPage.islandDescription": NoValues
  "SettingsPage.islandOff": NoValues
  "SettingsPage.islandWhenNeeded": NoValues
  "SettingsPage.automatic": { cheapestLabel: unknown }
  "SettingsPage.cheapestSmallModel": NoValues
  "SettingsPage.unavailableUsingAutomatic": { picked: unknown; cheapestLabel: unknown }
  "SettingsPage.automatic_1569": NoValues
  "SettingsPage.theConnectedCoreIsTooOldToTranslate": NoValues
  "SettingsPage.translateTo": NoValues
  "SettingsPage.aTranslateButtonAppearsWhenAReplyIs": NoValues
  "SettingsPage.autoTranslate": NoValues
  "SettingsPage.translateOnlyRepliesVisibleOnScreenClickOriginal": NoValues
  "SettingsPage.showUsageQuotaInStatusBar": NoValues
  "SettingsPage.subscriptionQuotaWindowsForEachAgentSuchAs": NoValues
  "SettingsPage.percentageDisplay": NoValues
  "SettingsPage.changesTheDisplayedNumberOnlyLowQuotaWarning": NoValues
  "SettingsPage.used": NoValues
  "SettingsPage.remaining": NoValues
  "SettingsPage.quotaAdviceAndAlerts": NoValues
  "SettingsPage.estimateUsagePaceAgainstResetTimesShowAdvice": NoValues
  "SettingsPage.showServiceWideResetAnnouncements": NoValues
  "SettingsPage.showUpcomingAndRecentResetsWhenServicesSuch": NoValues
  "SettingsPage.checking": NoValues
  "SettingsPage.notConnectedTheBrowserRunsInTheAntumi": NoValues
  "SettingsPage.starting": NoValues
  "SettingsPage.readyAndRunning": NoValues
  "SettingsPage.ready": NoValues
  "SettingsPage.error": { value1: unknown }
  "SettingsPage.agentOpensScreenshotsAndInteractsWithPagesIn": NoValues
  "SettingsPage.showBrowserAutomaticallyWhenAgentOpensAPage": NoValues
  "SettingsPage.whenOffClickOpenOnThePageCard": NoValues
  "SettingsPage.maximumConcurrentAgents": NoValues
  "SettingsPage.atTheLimitNewConversationsMustWaitAnd": NoValues
  "SettingsPage.items": NoValues
  "SettingsPage.concurrency": { value1: unknown }
  "SettingsPage.keepComputerAwake": NoValues
  "SettingsPage.agentsWaitingForYourInputDoNotPrevent": NoValues
  "SettingsPage.always": NoValues
  "SettingsPage.whileAgentsWorkOrSchedulesArePending": NoValues
  "SettingsPage.scheduledRunPermissions": NoValues
  "SettingsPage.scheduledTasksAndConversationsStartUnattendedInThis": { value1: unknown }
  "SettingsPage.carefulModes": { value1: unknown }
  "SettingsPage.carefulModeOf": { value1: unknown; value2: unknown }
  "SettingsPage.confirmUnattendedBypass": NoValues
  "SettingsPage.unattendedRunsAllowEverything": NoValues
  "SettingsPage.defaultPermissionMode": NoValues
  "SettingsPage.defaultPermissionModeDescription": { value1: unknown; value2: unknown }
  "SettingsPage.defaultPermissionFallbackSummary": { value1: unknown }
  "SettingsPage.defaultPermissionBypassNotice": NoValues
  "SettingsPage.defaultPermissionKeepExisting": NoValues
  "SettingsPage.defaultPermissionKeepExistingDescription": NoValues
  "SettingsPage.defaultPermissionAsk": NoValues
  "SettingsPage.defaultPermissionAskDescription": NoValues
  "SettingsPage.defaultPermissionAcceptEdits": NoValues
  "SettingsPage.defaultPermissionAcceptEditsDescription": NoValues
  "SettingsPage.defaultPermissionAuto": NoValues
  "SettingsPage.defaultPermissionAutoDescription": NoValues
  "SettingsPage.defaultPermissionPlan": NoValues
  "SettingsPage.defaultPermissionPlanDescription": NoValues
  "SettingsPage.defaultPermissionReadOnly": NoValues
  "SettingsPage.defaultPermissionReadOnlyDescription": NoValues
  "SettingsPage.defaultPermissionBypass": NoValues
  "SettingsPage.defaultPermissionBypassDescription": NoValues
  "SettingsPage.confirmDefaultPermissionBypass": NoValues
  "SettingsPage.promptSuggestions": NoValues
  "SettingsPage.showPredictions": NoValues
  "SettingsPage.predictYourNextMessageInGrayAfterEach": { startsLater: string }
  "SettingsPage.modelForQuickTasks_1609": NoValues
  "SettingsPage.useThisAgentSModelForTranslationCommit": NoValues
  "SettingsPage.access": NoValues
  "SettingsPage.letClaudeCodeUseYourChrome": NoValues
  "SettingsPage.useTheClaudeInChromeExtensionToOpen": NoValues
  "SettingsPage.noRecentProjectsProjectsAddedToTasksOr": NoValues
  "SettingsPage.invalidFormat": NoValues
  "SettingsPage.recordRawAgentTraffic": NoValues
  "SettingsPage.recordEveryIncomingAndOutgoingLineIncludingStderr": NoValues
  "SettingsPage.alreadyRecorded": NoValues
  "SettingsPage.storedInAntumiSessionsSessionWireUpTo": { value1: unknown }
  "SettingsPage.segmentsTotal": { value1: number | string; value2: unknown }
  "SettingsPage.deleteAll": NoValues
  "SettingsPage.connected": NoValues
  "SettingsPage.connecting": NoValues
  "SettingsPage.waitingForCoreToStart": NoValues
  "SettingsPage.eachTaskRunsInItsOwnWorktreeWhich": NoValues
  "SettingsPage.newTask": NoValues
  "SettingsPage.projectWebsite": NoValues
  "SettingsPage.desktopVersion": NoValues
  "SettingsPage.protocolVersion": NoValues
  "SettingsPage.interface": NoValues
  "SettingsPage.workspace": NoValues
  "SettingsPage.appearance": NoValues
  "SettingsPage.colorsChatAndTerminalDisplay": NoValues
  "SettingsPage.terminal": NoValues
  "SettingsPage.code": NoValues
  "SettingsPage.lineHeight": NoValues
  "SettingsPage.prompt": NoValues
  "SettingsPage.width": NoValues
  "SettingsPage.worked": NoValues
  "SettingsPage.language": NoValues
  "SettingsPage.chinese": NoValues
  "SettingsPage.english": NoValues
  "SettingsPage.japanese": NoValues
  "SettingsPage.korean": NoValues
  "SettingsPage.original": NoValues
  "SettingsPage.translation": NoValues
  "SettingsPage.usageQuota": NoValues
  "SettingsPage.agentSubscriptionQuotaInTheStatusBar": NoValues
  "SettingsPage.statusBar": NoValues
  "SettingsPage.quota": NoValues
  "SettingsPage.percentage": NoValues
  "SettingsPage.reset": NoValues
  "SettingsPage.serviceWideReset": NoValues
  "SettingsPage.announcement": NoValues
  "SettingsPage.notifications": NoValues
  "SettingsPage.notificationGeneral": NoValues
  "SettingsPage.howToNotifyYouWhenAgentsNeedYou": NoValues
  "SettingsPage.alert": NoValues
  "SettingsPage.badge": NoValues
  "SettingsPage.foreground": NoValues
  "SettingsPage.confirm": NoValues
  "SettingsPage.finished": NoValues
  "SettingsPage.unexpectedExit": NoValues
  "SettingsPage.popup": NoValues
  "SettingsPage.card": NoValues
  "SettingsPage.top": NoValues
  "SettingsPage.approval": NoValues
  "SettingsPage.runDescription": NoValues
  "SettingsPage.runAndPermissions": NoValues
  "SettingsPage.installation": NoValues
  "SettingsPage.projectList": NoValues
  "SettingsPage.backToConversations": NoValues
  "SettingsPage.runAndPermissionsDescription": NoValues
  "SettingsPage.perAgentLimits": NoValues
  "SettingsPage.adjust": NoValues
  "SettingsPage.permissions": NoValues
  "SettingsPage.permissionsDescription": NoValues
  "SettingsPage.conversationDescription": NoValues
  "SettingsPage.extensions": NoValues
  "SettingsPage.localAgents": NoValues
  "SettingsPage.installationSignInAndDefaultsForAgentExecution": NoValues
  "SettingsPage.local": NoValues
  "SettingsPage.install": NoValues
  "SettingsPage.signIn": NoValues
  "SettingsPage.version": NoValues
  "SettingsPage.scan": NoValues
  "SettingsPage.environment": NoValues
  "SettingsPage.check": NoValues
  "SettingsPage.notFound": NoValues
  "SettingsPage.disable": NoValues
  "SettingsPage.planning": NoValues
  "SettingsPage.unattended": NoValues
  "SettingsPage.records": NoValues
  "SettingsPage.history": NoValues
  "SettingsPage.quick": NoValues
  "SettingsPage.naming": NoValues
  "SettingsPage.firstTurn": NoValues
  "SettingsPage.everyTurn": NoValues
  "SettingsPage.autoArchive": NoValues
  "SettingsPage.inactive": NoValues
  "SettingsPage.cleanup": NoValues
  "SettingsPage.recentProjectsFilesCopiedIntoNewWorktreesSetup": NoValues
  "SettingsPage.repository": NoValues
  "SettingsPage.path": NoValues
  "SettingsPage.folder": NoValues
  "SettingsPage.installDependencies": NoValues
  "SettingsPage.tests": NoValues
  "SettingsPage.review": NoValues
  "SettingsPage.versionsUpdatesConnectionAndGit": NoValues
  "SettingsPage.protocol": NoValues
  "SettingsPage.connection": NoValues
  "SettingsPage.chatCommands": NoValues
  "SettingsPage.savedPromptsAvailableWithInTheComposerEdit": NoValues
  "SettingsPage.slash": NoValues
  "SettingsPage.shortcut": NoValues
  "SettingsPage.skills": NoValues
  "SettingsPage.installAgentSkillsSkillMdFromGitRepositories": NoValues
  "SettingsPage.plugins": NoValues
  "SettingsPage.update": NoValues
  "SettingsPage.rollback": NoValues
  "SettingsPage.manageMcpServersShareThemWithSelectedAgents": NoValues
  "SettingsPage.servers": NoValues
  "SettingsPage.tools": NoValues
  "SettingsPage.import": NoValues
  "SettingsPage.token": NoValues
  "SettingsPage.debug": NoValues
  "SettingsPage.rawDataExchangedBetweenAntumiAndAgents": NoValues
  "SettingsPage.logs": NoValues
  "SettingsPage.traffic": NoValues
  "SettingsPage.integrations": NoValues
  "SettingsPage.knowledgeBase": NoValues
  "SettingsPage.connectAMarkdownFolderOrObsidianVaultSo": NoValues
  "SettingsPage.notes": NoValues
  "SettingsPage.wikilinks": NoValues
  "SettingsPage.builtInBrowserUsedByAgents": NoValues
  "SettingsPage.webPages": NoValues
  "SettingsPage.panel": NoValues
  "SettingsPage.taskSourcePluginsConfigureSignInAndFilters": NoValues
  "SettingsPage.taskSources": NoValues
  "SettingsPage.taskSourcesDescription": NoValues
  "SettingsPage.settingsCategories": NoValues
  "SettingsPage.back": { value1: unknown }
  "SettingsPage.searchSettings": NoValues
  "SettingsPage.noSettingsFoundFor": { value1: unknown }
  "SettingsPage.modelProviders": NoValues
  "SettingsPage.modelProvidersDescription": NoValues
  "SettingsPage.sessionImport": NoValues
  "SettingsPage.sessionImportDescription": NoValues
  "SettingsPage.configTransfer": NoValues
  "SettingsPage.configTransferDescription": NoValues
  "SettingsPage.general": NoValues
  "SettingsPage.generalDescription": NoValues
  "SettingsPage.pauseBackgroundAnimations": NoValues
  "SettingsPage.pauseBackgroundAnimationsDescription": NoValues
  "ChatActivityStep.done": NoValues
  "ChatActivityStep.awaiting": NoValues
  "AgentTemplates.chooseHint": NoValues
  "AgentTemplates.emptyHint": NoValues
  "AgentTemplates.blank": NoValues
  "AgentTemplates.modelHint": NoValues
  "AgentTemplates.readOnlyUnsupported": NoValues
  "AgentTemplates.readOnlyByInstructionHint": NoValues
  "AgentTemplates.readOnlyHint": NoValues
  "AgentTemplates.developHint": NoValues
  "AgentTemplates.developModeHint": NoValues
  "AgentTemplates.developBypassHint": NoValues
  "AgentTemplates.toolsHint": NoValues
  "AgentTemplates.contextInstructions": NoValues
  "AgentTemplates.readOnlyInstructions": NoValues
  "AgentTemplates.outputInstructions": NoValues
  "AgentTemplates.explorerName": NoValues
  "AgentTemplates.explorerDescription": NoValues
  "AgentTemplates.explorerInstructions": NoValues
  "AgentTemplates.reviewerName": NoValues
  "AgentTemplates.reviewerDescription": NoValues
  "AgentTemplates.reviewerInstructions": NoValues
  "AgentTemplates.debuggerName": NoValues
  "AgentTemplates.debuggerDescription": NoValues
  "AgentTemplates.debuggerInstructions": NoValues
  "AgentTemplates.testerName": NoValues
  "AgentTemplates.testerDescription": NoValues
  "AgentTemplates.testerInstructions": NoValues
  "AgentTemplates.plannerName": NoValues
  "AgentTemplates.plannerDescription": NoValues
  "AgentTemplates.plannerInstructions": NoValues
  "AgentTemplates.explorerSummary": NoValues
  "AgentTemplates.reviewerSummary": NoValues
  "AgentTemplates.debuggerSummary": NoValues
  "AgentTemplates.testerSummary": NoValues
  "AgentTemplates.plannerSummary": NoValues
  "AgentTemplates.researcherName": NoValues
  "AgentTemplates.researcherSummary": NoValues
  "AgentTemplates.researcherDescription": NoValues
  "AgentTemplates.researcherInstructions": NoValues
  "AgentTemplates.polisherName": NoValues
  "AgentTemplates.polisherSummary": NoValues
  "AgentTemplates.polisherDescription": NoValues
  "AgentTemplates.polisherInstructions": NoValues
  "AgentTemplates.weeklyName": NoValues
  "AgentTemplates.weeklySummary": NoValues
  "AgentTemplates.weeklyDescription": NoValues
  "AgentTemplates.weeklyInstructions": NoValues
  "AgentTemplates.prSummaryName": NoValues
  "AgentTemplates.prSummarySummary": NoValues
  "AgentTemplates.prSummaryDescription": NoValues
  "AgentTemplates.prSummaryInstructions": NoValues
  "AgentTemplates.sceneAll": { count: unknown }
  "AgentTemplates.sceneDevelop": { count: unknown }
  "AgentTemplates.sceneWriting": { count: unknown }
  "AgentTemplates.sceneDaily": { count: unknown }
  "AgentTemplates.orTemplate": NoValues
  "AgentTemplates.fromTemplateHeading": NoValues
  "AgentTemplates.count": { count: number | string }
  "AgentMarkdown.importButton": NoValues
  "AgentMarkdown.importTitle": NoValues
  "AgentMarkdown.importHint": NoValues
  "AgentMarkdown.pickFile": NoValues
  "AgentMarkdown.urlPlaceholder": NoValues
  "AgentMarkdown.urlLabel": NoValues
  "AgentMarkdown.fetch": NoValues
  "AgentMarkdown.fetching": NoValues
  "AgentMarkdown.urlInvalid": NoValues
  "AgentMarkdown.urlNotFile": NoValues
  "AgentMarkdown.urlFailed": NoValues
  "AgentMarkdown.urlNotText": NoValues
  "AgentMarkdown.contentLabel": NoValues
  "AgentMarkdown.placeholder": NoValues
  "AgentMarkdown.importConfirm": NoValues
  "AgentMarkdown.empty": NoValues
  "AgentMarkdown.tooLarge": NoValues
  "AgentMarkdown.readFailed": NoValues
  "AgentMarkdown.fromFile": { name: unknown }
  "AgentMarkdown.fromMarkdown": NoValues
  "AgentMarkdown.warningTruncated": { field: unknown; limit: unknown }
  "AgentMarkdown.warningUnmatchedSkills": { names: unknown }
  "AgentMarkdown.warningUnmatchedMcp": { names: unknown }
  "AgentMarkdown.pickFolder": NoValues
  "AgentMarkdown.reading": { done: unknown; total: unknown }
  "AgentMarkdown.folderInvalid": NoValues
  "AgentMarkdown.folderRateLimited": NoValues
  "AgentMarkdown.folderNotFound": NoValues
  "AgentMarkdown.noAgentsFound": NoValues
  "AgentMarkdown.batchBack": NoValues
  "AgentMarkdown.batchNotAgents": { count: unknown }
  "AgentMarkdown.batchUnreadable": { count: unknown }
  "AgentMarkdown.batchTruncated": { count: unknown }
  "AgentMarkdown.batchSelectAll": NoValues
  "AgentMarkdown.batchSelectNone": NoValues
  "AgentMarkdown.batchSelected": { count: unknown }
  "AgentMarkdown.batchFilter": NoValues
  "AgentMarkdown.batchNoMatches": NoValues
  "AgentMarkdown.batchExists": NoValues
  "AgentMarkdown.batchReadOnly": NoValues
  "AgentMarkdown.batchDevelop": NoValues
  "AgentMarkdown.batchSkippedResources": NoValues
  "AgentMarkdown.batchGroup": NoValues
  "AgentMarkdown.batchNewGroup": { name: unknown }
  "AgentMarkdown.batchNoGroup": NoValues
  "AgentMarkdown.batchImport": { count: unknown }
  "AgentMarkdown.batchImporting": { done: unknown; total: unknown }
  "AgentMarkdown.batchFailed": { count: unknown }
  "AgentMarkdown.batchDone": NoValues
  "AgentMarkdown.batchImported": { count: unknown }
  "AgentMarkdown.exportButton": NoValues
  "AgentMarkdown.exportShort": NoValues
  "AgentDraft.label": NoValues
  "AgentDraft.placeholder": NoValues
  "AgentDraft.generate": NoValues
  "AgentDraft.generating": NoValues
  "AgentDraft.note": NoValues
  "AgentDraft.generatingNote": NoValues
  "AgentDraft.failed": { detail: unknown }
  "AgentDraft.unsupported": NoValues
  "AgentDraft.retry": NoValues
  "AgentDraft.blankInstead": NoValues
  "AgentsPageHeader.openNewConversation": NoValues
  "AgentCallQuestions.label": NoValues
  "AgentCallQuestions.asks": { name: unknown }
  "AgentCallQuestions.byCaller": NoValues
  "AgentCallQuestions.byUser": NoValues
  "AgentCallQuestions.answer": NoValues
  "AgentCallQuestions.placeholder": NoValues
  "AgentCallQuestions.send": NoValues
  "AgentCallQuestions.hint": NoValues
  "AgentCallQuestions.received": NoValues
  "AgentCallQuestions.receivedMany": { count: unknown }
  "ListSearch.byNameOrDescription": NoValues
  "GroupedChecklist.picked": { count: unknown }
  "GroupedChecklist.remove": { name: unknown }
  "GroupedChecklist.pickGroup": { name: unknown }
  "GroupedChecklist.count": { picked: unknown; total: unknown }
  "GroupedChecklist.noMatches": NoValues
  "GroupedChecklist.unavailable": { name: unknown }
  "AgentGroups.groups": NoValues
  "AgentGroups.all": NoValues
  "AgentGroups.ungrouped": NoValues
  "AgentGroups.newGroup": NoValues
  "AgentGroups.newGroupPlaceholder": NoValues
  "AgentGroups.name": NoValues
  "AgentGroups.nameTaken": NoValues
  "AgentGroups.actions": NoValues
  "AgentGroups.rename": NoValues
  "AgentGroups.delete": NoValues
  "AgentGroups.deleteQuestion": { name: unknown; count: number | string }
  "AgentGroups.deleteEmptyQuestion": { name: unknown }
  "AgentGroups.deleteConfirm": NoValues
  "AgentGroups.moveTo": NoValues
  "AgentGroups.select": NoValues
  "AgentGroups.selectedCount": { count: unknown }
  "AgentGroups.selectAll": NoValues
  "AgentGroups.done": NoValues
  "AgentGroups.empty": NoValues
  "AgentGroups.inGroup": { name: unknown }
  "ManagedComposer.messageToMember": NoValues
  "ManagedComposer.steerPlaceholder": { keys: unknown }
  "ManagedComposer.redirect": NoValues
  "ManagedComposer.redirectPlaceholder": { keys: unknown }
  "ManagedComposer.redirectHint": NoValues
  "ManagedComposer.steerHint": NoValues
  "ManagedComposer.notTaken": NoValues
  "ManagedComposer.imagesNeedSteer": NoValues
  "WechatRemote.title": NoValues
  "WechatRemote.connection": NoValues
  "WechatRemote.description": NoValues
  "WechatRemote.usage": NoValues
  "WechatRemote.account": NoValues
  "WechatRemote.scan": NoValues
  "WechatRemote.qr": NoValues
  "WechatRemote.pin": NoValues
  "WechatRemote.submitPin": NoValues
  "WechatRemote.conversation": NoValues
  "WechatRemote.conversationDescription": NoValues
  "WechatRemote.authorizeDescription": NoValues
  "WechatRemote.currentDescription": NoValues
  "WechatRemote.authorizedConversations": NoValues
  "WechatRemote.authorizedDescription": NoValues
  "WechatRemote.authorizedLimit": { max: unknown }
  "WechatRemote.addAccess": NoValues
  "WechatRemote.activeConversation": NoValues
  "WechatRemote.revokeAccess": NoValues
  "WechatRemote.select": NoValues
  "WechatRemote.selectWithAgents": NoValues
  "WechatRemote.noConversations": NoValues
  "WechatRemote.untitled": NoValues
  "WechatRemote.agentsGroup": NoValues
  "WechatRemote.conversationsGroup": NoValues
  "WechatRemote.agentHome": { name: unknown }
  "WechatRemote.agentRow": NoValues
  "WechatRemote.activeAgent": NoValues
  "WechatRemote.authorize": NoValues
  "WechatRemote.enabled": NoValues
  "WechatRemote.notifications": NoValues
  "WechatRemote.notificationsDescription": NoValues
  "WechatRemote.notification.completed": NoValues
  "WechatRemote.notification.failed": NoValues
  "WechatRemote.notification.requests": NoValues
  "WechatRemote.remove": NoValues
  "WechatRemote.removeConfirm": NoValues
  "WechatRemote.state.off": NoValues
  "WechatRemote.state.pairing": NoValues
  "WechatRemote.state.pin": NoValues
  "WechatRemote.state.confirm": NoValues
  "WechatRemote.state.connecting": NoValues
  "WechatRemote.state.waiting": NoValues
  "WechatRemote.state.ready": NoValues
  "WechatRemote.state.reauth": NoValues
  "WechatRemote.state.error": NoValues
  "WechatRemote.error.network": NoValues
  "WechatRemote.error.protocol": NoValues
  "WechatRemote.error.expired": NoValues
  "WechatRemote.error.already-bound": NoValues
  "WechatRemote.error.limited": NoValues
  "WechatRemote.error.rejected": NoValues
  "MobileSettings.title": NoValues
  "MobileSettings.description": NoValues
  "MobileSettings.loading": NoValues
  "MobileSettings.allow": NoValues
  "MobileSettings.allowDescription": NoValues
  "MobileSettings.state": NoValues
  "MobileSettings.addresses": { addresses: unknown }
  "MobileSettings.noAddresses": NoValues
  "MobileSettings.running": { port: unknown }
  "MobileSettings.starting": NoValues
  "MobileSettings.portInUse": { port: unknown }
  "MobileSettings.failed": { error: unknown }
  "MobileSettings.off": NoValues
  "MobileSettings.port": NoValues
  "MobileSettings.portDescription": { port: unknown }
  "MobileSettings.extraHosts": NoValues
  "MobileSettings.extraHostsDescription": NoValues
  "MobileSettings.extraHostsInvalid": { host: unknown }
  "MobileSettings.extraHostsTooMany": { max: unknown }
  "MobileSettings.ways": NoValues
  "MobileSettings.wifiTab": NoValues
  "MobileSettings.bridgeTab": NoValues
  "MobileSettings.wifi": NoValues
  "MobileSettings.wifiDescription": NoValues
  "MobileSettings.wifiNone": NoValues
  "MobileSettings.tailscale": NoValues
  "MobileSettings.tailscaleDescription": NoValues
  "MobileSettings.tailscaleReady": { name: unknown }
  "MobileSettings.tailscaleDownload": NoValues
  "MobileSettings.relay": NoValues
  "MobileSettings.relayDescription": NoValues
  "MobileSettings.relaySetUp": NoValues
  "MobileSettings.relayShow": NoValues
  "MobileSettings.relayHide": NoValues
  "MobileSettings.relayServer": NoValues
  "MobileSettings.relayPort": NoValues
  "MobileSettings.relayServerDescription": NoValues
  "MobileSettings.relayBandwidth": NoValues
  "MobileSettings.relayBandwidthPlaceholder": NoValues
  "MobileSettings.relayCreate": NoValues
  "MobileSettings.relayStep1": { server: unknown }
  "MobileSettings.relayStep1Description": { port: unknown }
  "MobileSettings.relayCopyScript": NoValues
  "MobileSettings.relayStep2": NoValues
  "MobileSettings.relayOff": NoValues
  "MobileSettings.relayDownloading": NoValues
  "MobileSettings.relayConnected": { ago: unknown }
  "MobileSettings.relayWaiting": { port: unknown }
  "MobileSettings.relayUnsupported": NoValues
  "MobileSettings.relayDownloadFailed": NoValues
  "MobileSettings.relayExited": { error: unknown }
  "MobileSettings.relayRetry": NoValues
  "MobileSettings.relayStep3": NoValues
  "MobileSettings.relayStep3Description": NoValues
  "MobileSettings.relayInstallCode": NoValues
  "MobileSettings.relayConfigCode": NoValues
  "MobileSettings.relayShowConfig": NoValues
  "MobileSettings.relayChangeServer": NoValues
  "MobileSettings.relayRemove": NoValues
  "MobileSettings.relayRemoveConfirm": NoValues
  "MobileSettings.bridge": NoValues
  "MobileSettings.bridgeAuthor": NoValues
  "MobileSettings.bridgeAuthorDescription": { wechat: unknown; note: unknown }
  "MobileSettings.bridgeCopyWechat": NoValues
  "MobileSettings.bridgeSponsor": NoValues
  "MobileSettings.bridgeSuccess": NoValues
  "MobileSettings.bridgeSuccessSponsor": NoValues
  "MobileSettings.bridgeSponsorDescription": NoValues
  "MobileSettings.bridgeStep1Description": { port: unknown }
  "MobileSettings.bridgeCopyScript": NoValues
  "MobileSettings.bridgeStep2": NoValues
  "MobileSettings.bridgeStep2Description": { port: unknown }
  "MobileSettings.bridgeInvalid": { address: unknown }
  "MobileSettings.bridgeStep3": NoValues
  "MobileSettings.bridgeStep3Description": NoValues
  "MobileSettings.bridgeOff": NoValues
  "MobileSettings.bridgeConnecting": NoValues
  "MobileSettings.bridgeConnected": { address: unknown }
  "MobileSettings.bridgeWrongSecret": NoValues
  "MobileSettings.bridgeFailed": { error: unknown }
  "MobileSettings.bridgeConnectedAs": { address: unknown; label: unknown }
  "MobileSettings.bridgeDraining": { address: unknown }
  "MobileSettings.bridgeTokenRequired": NoValues
  "MobileSettings.bridgeTokenInvalid": NoValues
  "MobileSettings.bridgeTokenExpired": NoValues
  "MobileSettings.bridgeCodeRequired": NoValues
  "MobileSettings.bridgeCodeInvalid": NoValues
  "MobileSettings.bridgeRemoved": NoValues
  "MobileSettings.bridgeKeyMismatch": NoValues
  "MobileSettings.bridgeFull": NoValues
  "MobileSettings.bridgeDrained": NoValues
  "MobileSettings.bridgeInvalidToken": NoValues
  "MobileSettings.bridgeInvalidCode": NoValues
  "MobileSettings.bridgeRemoveConfirm": NoValues
  "MobileSettings.projectRoot": NoValues
  "MobileSettings.projectRootDescription": NoValues
  "MobileSettings.stopSharing": NoValues
  "MobileSettings.guide": NoValues
  "MobileSettings.guideDescription": NoValues
  "MobileSettings.openGuide": NoValues
  "MobileSettings.save": NoValues
  "MobileSettings.devices": NoValues
  "MobileSettings.addPhone": NoValues
  "MobileSettings.addPhoneDescription": NoValues
  "MobileSettings.newCode": NoValues
  "MobileSettings.noDevices": NoValues
  "MobileSettings.qrLabel": NoValues
  "MobileSettings.scan": NoValues
  "MobileSettings.scanHint": { minutes: unknown; seconds: unknown }
  "MobileSettings.copyLink": NoValues
  "MobileSettings.cancel": NoValues
  "MobileSettings.confirmTitle": { name: unknown }
  "MobileSettings.codeLabel": NoValues
  "MobileSettings.confirmHint": NoValues
  "MobileSettings.operateWarning": NoValues
  "MobileSettings.allowView": NoValues
  "MobileSettings.allowOperate": NoValues
  "MobileSettings.refuse": NoValues
  "MobileSettings.online": NoValues
  "MobileSettings.lastSeen": { ago: unknown }
  "MobileSettings.neverSeen": NoValues
  "MobileSettings.pairedAgo": { ago: unknown }
  "MobileSettings.devicePush": NoValues
  "MobileSettings.view": NoValues
  "MobileSettings.operate": NoValues
  "MobileSettings.revoke": NoValues
  "MobileSettings.revokeConfirm": { name: unknown }
  "MobileSettings.web": NoValues
  "MobileSettings.otherPlatform": NoValues
  "MobileSettings.push": NoValues
  "MobileSettings.pushUrl": NoValues
  "MobileSettings.pushDescription": NoValues
  "MobileSettings.app": NoValues
  "MobileSettings.download": NoValues
  "MobileSettings.android": NoValues
  "MobileSettings.downloadDescription": NoValues
  "MobileSettings.harmony": NoValues
  "MobileSettings.harmonyDescription": NoValues
  "MobileSettings.openReleases": NoValues
  "StorageSettings.title": NoValues
  "StorageSettings.description": NoValues
  "StorageSettings.attachments": NoValues
  "StorageSettings.counting": NoValues
  "StorageSettings.usage": { files: unknown; size: unknown; unusedFiles: unknown; unusedSize: unknown }
  "StorageSettings.empty": NoValues
  "StorageSettings.usageAllUsed": { files: unknown; size: unknown }
  "StorageSettings.sweep": NoValues
  "StorageSettings.sweeping": NoValues
  "StorageSettings.sweepConfirm": { files: unknown; size: unknown }
  "StorageSettings.swept": { files: unknown; size: unknown }
  "StorageSettings.automatic": NoValues
  "StorageSettings.automaticDescription": NoValues
  "SupportSettings.title": NoValues
  "SupportSettings.description": NoValues
  "SupportSettings.share": NoValues
  "SupportSettings.shareDescription": NoValues
  "SupportSettings.copyShare": NoValues
  "SupportSettings.shareText": { url: unknown }
  "SupportSettings.shareThanks": NoValues
  "SupportSettings.shareFailed": NoValues
  "SupportSettings.sponsor": NoValues
  "SupportSettings.sponsorDescription": NoValues
  "SupportSettings.openSponsor": NoValues
  "SupportSettings.sponsorNote": NoValues
  "SupportSettings.sponsorWechat": NoValues
  "SupportSettings.sponsorWechatQr": NoValues
  "SupportSettings.sponsorAlipay": NoValues
  "SupportSettings.sponsorAlipayQr": NoValues
  "SupportSettings.feedback": NoValues
  "SupportSettings.feedbackDescription": NoValues
  "SupportSettings.openFeedback": NoValues
  "SupportSettings.name": NoValues
  "SupportSettings.nameDescription": NoValues
  "SupportSettings.community": NoValues
  "SupportSettings.communityDescription": NoValues
  "SupportSettings.wechatQr": NoValues
  "ProjectStar.title": NoValues
  "ProjectStar.thanks": NoValues
  "ProjectStar.checking": NoValues
  "ProjectStar.starring": NoValues
  "ProjectStar.star": NoValues
  "ProjectStar.openGithub": NoValues
  "ProjectStar.unavailable": NoValues
  "ProjectStar.permissionDenied": NoValues
  "ProjectStar.accountChanged": NoValues
  "ProjectStar.failed": NoValues
  "Readiness.unknownProvider": NoValues
  "Readiness.state.checking": NoValues
  "Readiness.state.unsupported": NoValues
  "Readiness.state.disabled": NoValues
  "Readiness.state.missing": NoValues
  "Readiness.state.cli-missing": NoValues
  "Readiness.state.incompatible-version": NoValues
  "Readiness.state.probe-failed": NoValues
  "Readiness.state.needs-check": NoValues
  "Readiness.state.needs-account": NoValues
  "Readiness.state.needs-provider": NoValues
  "Readiness.state.unknown-auth": NoValues
  "Readiness.state.authorize-on-use": NoValues
  "Readiness.nativeProviderReady": NoValues
  "Readiness.signedInReady": NoValues
  "Readiness.accountReady": NoValues
  "Readiness.providerReady": NoValues
  "SetupGuide.title": NoValues
  "SetupGuide.done": NoValues
  "SetupGuide.waiting": NoValues
  "SetupGuide.disconnected": NoValues
  "SetupGuide.chooseAgent": NoValues
  "SetupGuide.pause": NoValues
  "SetupGuide.resumeHint": NoValues
  "SetupGuide.agents": NoValues
  "SetupGuide.enable": NoValues
  "SetupGuide.providers": NoValues
  "SetupGuide.refresh": NoValues
  "SetupGuide.checking": NoValues
  "SetupGuide.confirm": NoValues
  "SetupGuide.deferAuth": NoValues
  "SetupGuide.confirmed": NoValues
  "SetupGuide.deferredAuth": NoValues
  "SetupGuide.providerConfigured": { name: unknown }
  "SetupGuide.providerUntested": NoValues
  "SetupGuide.providerPassed": NoValues
  "SetupGuide.providerFailed": NoValues
  "SetupGuide.providerTesting": NoValues
  "SetupGuide.sourceQuestion": NoValues
  "SetupGuide.configureSources": NoValues
  "SetupGuide.skipSources": NoValues
  "SetupGuide.installSources": NoValues
  "SetupGuide.sourceConfiguration": NoValues
  "SetupGuide.selectSource": NoValues
  "SetupGuide.sourceConfigured": { names: unknown }
  "SetupGuide.sourceSkipped": NoValues
  "SetupGuide.sourceProblem": { reason: unknown }
  "SetupGuide.findingSessions": NoValues
  "SetupGuide.sessionsFound": { count: number | string }
  "SetupGuide.skipSessions": NoValues
  "SetupGuide.finish": NoValues
  "SetupGuide.noSupportedAgent": NoValues
  "ResumableSessions.title": NoValues
  "ResumableSessions.found": { count: number | string; agents: unknown }
  "ResumableSessions.resume": NoValues
  "ResumableSessions.resumeLabel": { title: unknown }
  "ResumableSessions.resuming": NoValues
  "ResumableSessions.viewAll": NoValues
  "InstalledAgentsSettings.nativeProviderHint": NoValues
  "InstalledAgentsSettings.nativeModelsUnchecked": NoValues
  "InstalledAgentsSettings.nativeModelsChecking": NoValues
  "InstalledAgentsSettings.nativeModelsListed": { count: unknown }
  "InstalledAgentsSettings.nativeModelsUnavailable": NoValues
  "InstalledAgentsSettings.verifyNativeModels": NoValues
  "InstalledAgentsSettings.verifyNativeModelsAgain": NoValues
  "InstalledAgentsSettings.nativeModelsHint": NoValues
  "InstalledAgentsSettings.nativeModelsHelp": { agent: unknown }
  "InstalledAgentsSettings.backend": NoValues
  "InstalledAgentsSettings.backendAuto": NoValues
  "InstalledAgentsSettings.backendActive": { active: unknown }
  "InstalledAgentsSettings.backendHint": NoValues
  "InstalledAgentsSettings.backendUpgradeHint": { preferred: unknown }
  "InstalledAgentsSettings.backendUpgradeHintRow": { preferred: unknown }
  "InstalledAgentsSettings.defaultModel": NoValues
  "InstalledAgentsSettings.defaultModelFollow": NoValues
  "InstalledAgentsSettings.defaultModelFollowHint": NoValues
  "InstalledAgentsSettings.defaultModelOverrideHint": NoValues
  "InstalledAgentsSettings.details": NoValues
  "InstalledAgentsSettings.ready": NoValues
  "InstalledAgentsSettings.needsSignIn": NoValues
  "InstalledAgentsSettings.needsCheck": NoValues
  "InstalledAgentsSettings.needsCli": NoValues
  "InstalledAgentsSettings.needsUpdate": NoValues
  "InstalledAgentsSettings.launchCheckFailed": NoValues
  "InstalledAgentsSettings.providerFailed": NoValues
  "InstalledAgentsSettings.needsProvider": NoValues
  "InstalledAgentsSettings.updateShort": { version: unknown }
  "InstalledAgentsSettings.authorizeOnUse": NoValues
  "InstalledAgentsSettings.signInUnconfirmed": NoValues
  "InstalledAgentsSettings.providerUnconfirmed": NoValues
  "InstalledAgentsSettings.agentSettings": { agent: unknown }
  "InstalledAgentsSettings.updatesCount": { count: unknown }
  "InstalledAgentsSettings.signInUnknown": NoValues
  "InstalledAgentsSettings.runSettingsTitle": { agent: unknown }
  "InstalledAgentsSettings.signInAction": NoValues
  "InstalledAgentsSettings.setUpProviderAction": NoValues
  "InstalledAgentsSettings.copyCommand": NoValues
  "InstalledAgentsSettings.versionUnknown": NoValues
  "InstalledAgentsSettings.disabled": NoValues
  "InstalledAgentsSettings.signedIn": NoValues
  "InstalledAgentsSettings.signInChecking": NoValues
  "InstalledAgentsSettings.signInCheckFailed": NoValues
  "InstalledAgentsSettings.notSignedIn": NoValues
  "InstalledAgentsSettings.checkWhetherTheCliCanStart": { value1: unknown; value2: unknown }
  "InstalledAgentsSettings.signIn": NoValues
  "InstalledAgentsSettings.keepAtLeastOneAgentEnabled": NoValues
  "InstalledAgentsSettings.cliNotFound": NoValues
  "InstalledAgentsSettings.appDetectedInstallItsCliToUseIt": { value1: unknown }
  "InstalledAgentsSettings.install": NoValues
  "InstalledAgentsSettings.openingTerminal": NoValues
  "InstalledAgentsSettings.viewInstallationProgress": NoValues
  "InstalledAgentsSettings.retryInstallation": NoValues
  "InstalledAgentsSettings.installInTerminal": NoValues
  "InstalledAgentsSettings.viewInstallationOutput": NoValues
  "InstalledAgentsSettings.installationFailedExitCodeReviewOutputAndRetry": { value1: unknown }
  "InstalledAgentsSettings.installationFailedUnknownExitCode": NoValues
  "InstalledAgentsSettings.installationCommandFinishedIfCliIsStillMissing": NoValues
  "InstalledAgentsSettings.appFoundAgentCommandNotFound": NoValues
  "InstalledAgentsSettings.commandResponded": { value1: unknown }
  "InstalledAgentsSettings.versionNotRecognized": NoValues
  "InstalledAgentsSettings.commandFoundCannotVerifyVersionThroughWindowsCommand": NoValues
  "InstalledAgentsSettings.commandFoundVersionCheckFailedMayNotStart": NoValues
  "InstalledAgentsSettings.commandFoundVersionNotVerified": NoValues
  "InstalledAgentsSettings.notSupportedYet": NoValues
  "InstalledAgentsSettings.app": NoValues
  "InstalledAgentsSettings.agentsOnThisComputer": NoValues
  "InstalledAgentsSettings.scanAgainAfterInstallingOrSigningIn": NoValues
  "InstalledAgentsSettings.scanning": NoValues
  "InstalledAgentsSettings.scanAgain": NoValues
  "InstalledAgentsSettings.notScannedYet": NoValues
  "InstalledAgentsSettings.installed": NoValues
  "InstalledAgentsSettings.dragToReorder": NoValues
  "InstalledAgentsSettings.reorderAgent": { agent: unknown }
  "InstalledAgentsSettings.zcodeCustomInstall": NoValues
  "InstalledAgentsSettings.zcodeJunctionHelp": NoValues
  "InstalledAgentsSettings.zcodeJunctionCommand": NoValues
  "InstalledAgentsSettings.availableToInstall": NoValues
  "InstalledAgentsSettings.foundOnThisComputerButCannotRunIn": NoValues
  "InstalledAgentsSettings.antumiSearchesTheseDirectoriesForCommands": { value1: unknown }
  "InstalledAgentsSettings.pathUsedByCoreAndAgentsPlusCommon": NoValues
  "ModelsUnavailable.text": { reason: unknown }
  "ModelsUnavailable.openSettings": NoValues
  "ProblemDetail.view": NoValues
  "ProblemDetail.title": NoValues
  "Pet.builtin": NoValues
  "Pet.installed": NoValues
  "Pet.downloadAndUse": { size: unknown }
  "Pet.updateAndUse": NoValues
  "Pet.downloading": { percent: unknown }
  "Pet.downloadProgress": NoValues
  "Pet.cancelDownload": NoValues
  "Pet.remove": NoValues
  "Pet.downloadFailed": NoValues
  "Pet.downloadFailedBecause": { reason: unknown }
  "Pet.removeFailed": NoValues
  "Pet.downloadUnavailable": NoValues
  "Pet.title": NoValues
  "Pet.description": NoValues
  "Pet.sectionMode": NoValues
  "Pet.sectionAppearance": NoValues
  "Pet.sectionBehavior": NoValues
  "Pet.sectionAssistant": NoValues
  "Pet.sectionNotifications": NoValues
  "Pet.mode": NoValues
  "Pet.modeDescription": NoValues
  "Pet.modeInApp": NoValues
  "Pet.modeDesktop": NoValues
  "Pet.modeOff": NoValues
  "Pet.modeDesktopUnavailable": NoValues
  "Pet.opacity": NoValues
  "Pet.opacityDescription": NoValues
  "Pet.rememberPosition": NoValues
  "Pet.rememberPositionDescription": NoValues
  "Pet.resetPosition": NoValues
  "Pet.resetPositionDescription": NoValues
  "Pet.edgeSnap": NoValues
  "Pet.edgeSnapDescription": NoValues
  "Pet.dnd": NoValues
  "Pet.dndDescription": NoValues
  "Pet.hudToggle": NoValues
  "Pet.hudToggleDescription": NoValues
  "Pet.permissionBubbleToggle": NoValues
  "Pet.permissionBubbleToggleDescription": NoValues
  "Pet.notifyEvents": NoValues
  "Pet.notifyEventsDescription": NoValues
  "Pet.notifySound": NoValues
  "Pet.notifySoundDescription": NoValues
  "Pet.previewSound": NoValues
  "Pet.stateIdle": NoValues
  "Pet.stateThinking": NoValues
  "Pet.stateToolRunning": NoValues
  "Pet.stateToolRunningNamed": { tool: unknown }
  "Pet.stateCollaborating": { count: unknown }
  "Pet.stateAwaitingApproval": NoValues
  "Pet.stateAwaitingInput": NoValues
  "Pet.stateCompleted": NoValues
  "Pet.stateFailed": NoValues
  "Pet.stateDnd": NoValues
  "Pet.eventPermissionTitle": { title: unknown }
  "Pet.eventPermissionBody": { agent: unknown; detail: unknown }
  "Pet.eventAwaitingInputTitle": { title: unknown }
  "Pet.eventAwaitingInputBody": { agent: unknown }
  "Pet.eventCompletedTitle": { title: unknown }
  "Pet.eventCompletedBody": { agent: unknown }
  "Pet.eventFailedTitle": { title: unknown }
  "Pet.eventFailedBody": { agent: unknown }
  "Pet.hudTitle": NoValues
  "Pet.hudActiveCount": { count: unknown }
  "Pet.hudPendingCount": { count: unknown }
  "Pet.hudFailedCount": { count: unknown }
  "Pet.hudDismissFailure": NoValues
  "Pet.hudDismissFailureFor": { title: unknown }
  "Pet.hudEmpty": NoValues
  "Pet.hudEmptyHint": NoValues
  "Pet.hudPendingBanner": { count: number | string }
  "Pet.hudHandleNow": NoValues
  "Pet.hudOpenMain": NoValues
  "Pet.hudNewSession": NoValues
  "Pet.hudTeamBadge": NoValues
  "Pet.hudTaskBadge": NoValues
  "Pet.hudManagedWorkspace": NoValues
  "Pet.hudUnread": NoValues
  "Pet.permissionBubbleLabel": NoValues
  "Pet.permissionOpenInAntumi": NoValues
  "Pet.permissionCollapse": NoValues
  "Pet.menuAriaLabel": NoValues
  "Pet.menuOpenAntumi": NoValues
  "Pet.menuNewConversation": NoValues
  "Pet.menuSelectProject": NoValues
  "Pet.menuPickFolder": NoValues
  "Pet.menuViewPending": { count: unknown }
  "Pet.menuNoPending": NoValues
  "Pet.menuToggleHud": NoValues
  "Pet.menuHideHud": NoValues
  "Pet.menuEnterMini": NoValues
  "Pet.menuExitMini": NoValues
  "Pet.menuToggleDnd": NoValues
  "Pet.menuSwitchMode": NoValues
  "Pet.menuOpenSettings": NoValues
  "Pet.miniRestoreTitle": NoValues
  "Pet.createYourOwn": NoValues
  "Pet.creationDescription": NoValues
  "Pet.copyCreationGuide": NoValues
  "Pet.guideTabNative": NoValues
  "Pet.guideTabCodex": NoValues
  "Pet.tabOfficial": NoValues
  "Pet.tabMine": NoValues
  "Pet.tabCommunity": NoValues
  "Pet.inUse": NoValues
  "Pet.useNow": NoValues
  "Pet.updateAvailable": NoValues
  "Pet.previewAction": NoValues
  "Pet.formatNative": NoValues
  "Pet.formatCodexV1": NoValues
  "Pet.formatCodexV2": NoValues
  "Pet.sourceBuiltin": NoValues
  "Pet.sourceOfficial": NoValues
  "Pet.sourceLocal": NoValues
  "Pet.sourcePlugin": NoValues
  "Pet.fromPlugin": { name: unknown }
  "Pet.sourceCodex": NoValues
  "Pet.sourcePetdex": NoValues
  "Pet.importTitle": NoValues
  "Pet.importDescription": NoValues
  "Pet.importZip": NoValues
  "Pet.importFolder": NoValues
  "Pet.scanCodex": NoValues
  "Pet.scanningCodex": NoValues
  "Pet.scanEmpty": NoValues
  "Pet.scanFoundCount": { count: number | string }
  "Pet.importOneClick": NoValues
  "Pet.importing": NoValues
  "Pet.reimportReplace": NoValues
  "Pet.importAsCopy": NoValues
  "Pet.importSuccess": { name: unknown }
  "Pet.importSuccessRenamed": { id: unknown }
  "Pet.importConflictPrompt": { id: unknown }
  "Pet.importBuiltinProtected": NoValues
  "Pet.importErrorFormat": NoValues
  "Pet.importErrorMissing": NoValues
  "Pet.importErrorImage": NoValues
  "Pet.importErrorZip": NoValues
  "Pet.importErrorTooLarge": NoValues
  "Pet.importErrorLimit": NoValues
  "Pet.importErrorGeneric": { reason: unknown }
  "Pet.ecosystemUnavailable": NoValues
  "Pet.mineEmpty": NoValues
  "Pet.communitySearchPlaceholder": NoValues
  "Pet.communityKindAll": NoValues
  "Pet.communityKindCharacter": NoValues
  "Pet.communityKindCreature": NoValues
  "Pet.communityKindObject": NoValues
  "Pet.communityVibeAll": NoValues
  "Pet.communitySortPopular": NoValues
  "Pet.communitySortNewest": NoValues
  "Pet.communitySortCurated": NoValues
  "Pet.communityRefresh": NoValues
  "Pet.communityRetry": NoValues
  "Pet.communityLoading": NoValues
  "Pet.communityLoadMore": NoValues
  "Pet.communityEmpty": NoValues
  "Pet.communityOfflineStale": NoValues
  "Pet.communityUnavailable": { reason: unknown }
  "Pet.communityTotal": { total: unknown }
  "Pet.communityInstall": NoValues
  "Pet.communityInstalled": NoValues
  "Pet.communityPreviewLoading": NoValues
  "Pet.communityPreviewFailed": NoValues
  "Pet.communityDisclaimer": NoValues
  "Pet.communityTakedown": NoValues
  "Pet.authorBy": { author: unknown }
  "Pet.licenseLabel": NoValues
  "Pet.licenseUnspecified": NoValues
  "Pet.versionLabel": NoValues
  "Pet.sourceLabel": NoValues
  "Pet.formatLabel": NoValues
  "Pet.openInPetdex": NoValues
  "Pet.previewHintV2": NoValues
  "Pet.previewClose": NoValues
  "Pet.animIdle": NoValues
  "Pet.animRunRight": NoValues
  "Pet.animRunLeft": NoValues
  "Pet.animRunning": NoValues
  "Pet.animWaiting": NoValues
  "Pet.animReview": NoValues
  "Pet.animWaving": NoValues
  "Pet.animJumping": NoValues
  "Pet.animFailed": NoValues
  "Pet.animSit": NoValues
  "Pet.animNap": NoValues
  "Pet.animGaze": NoValues
  "Pet.activity": NoValues
  "Pet.activityDescription": NoValues
  "Pet.quiet": NoValues
  "Pet.medium": NoValues
  "Pet.lively": NoValues
  "Pet.size": NoValues
  "Pet.sizeDescription": NoValues
  "Pet.ariaName": NoValues
  "Pet.dismiss": NoValues
  "UsageAnalytics.identityPaused": NoValues
  "UsageAnalytics.retryReset": NoValues
  "UsageAnalytics.unallocated": { count: unknown; tokens: unknown }
  "UsageAnalytics.all": NoValues
  "UsageAnalytics.external": NoValues
  "UsageAnalytics.source": NoValues
  "UsageAnalytics.clearFilters": NoValues
  "UsageAnalytics.unknownAccount": NoValues
  "UsageAnalytics.unknownModel": NoValues
  "UsageAnalytics.failed": NoValues
  "UsageAnalytics.costNote": { priced: unknown; total: unknown }
  "UsageAnalytics.reportedEstimated": { reported: unknown; estimated: unknown }
  "UsageAnalytics.dailyTokens": NoValues
  "UsageAnalytics.models": NoValues
  "UsageAnalytics.accounts": NoValues
  "UsageAnalytics.sessions": NoValues
  "UsageAnalytics.background": NoValues
  "UsageAnalytics.sessionLimit": NoValues
  "UsageAnalytics.partial": NoValues
  "UsageAnalytics.scanNote": { files: unknown; at: unknown }
  "UsageAnalytics.empty": NoValues
  "UsageAnalytics.forecasts": NoValues
  "UsageAnalytics.stale": NoValues
  "UsageAnalytics.idle": NoValues
  "UsageAnalytics.insufficient": NoValues
  "UsageAnalytics.windowAverage": NoValues
  "UsageAnalytics.recentRate": NoValues
  "UsageAnalytics.resetFirst": NoValues
  "UsageAnalytics.exhaustsAt": { at: unknown }
  "UsageAnalytics.automation": NoValues
  "UsageAnalytics.account": NoValues
  "UsageAnalytics.dailyWarmup": NoValues
  "UsageAnalytics.dailyHint": NoValues
  "UsageAnalytics.timeZone": NoValues
  "UsageAnalytics.afterReset": NoValues
  "UsageAnalytics.weekReset": NoValues
  "UsageAnalytics.weekHint": NoValues
  "UsageAnalytics.expiringReset": NoValues
  "UsageAnalytics.expiringHint": NoValues
  "UsageAnalytics.invalidPolicy": NoValues
  "UsageAnalytics.warmupNote": NoValues
  "UsageAnalytics.recentActions": NoValues
  "UsageAnalytics.action.warmup": NoValues
  "UsageAnalytics.action.week": NoValues
  "UsageAnalytics.action.expiring": NoValues
  "UsageAnalytics.action.manual": NoValues
  "UsageAnalytics.state.pending": NoValues
  "UsageAnalytics.state.completed": NoValues
  "UsageAnalytics.state.failed": NoValues
  "agentCli.targetNotReached": NoValues
  "agentCli.checking": NoValues
  "agentCli.channelNative": NoValues
  "agentCli.channelNpm": NoValues
  "agentCli.channelPnpm": NoValues
  "agentCli.channelBun": NoValues
  "agentCli.channelHomebrew": NoValues
  "agentCli.channelDesktop": NoValues
  "agentCli.openConversation": { title: unknown }
  "agentCli.cancel": NoValues
  "agentCli.starting": NoValues
  "agentCli.upgrade": NoValues
  "agentCli.checkUpgrade": NoValues
  "agentCli.checkUpgradeHint": NoValues
  "agentCli.orRunInTerminal": NoValues
  "agentCli.upgradeUnavailableInApp": NoValues
  "agentCli.backendOutdatedUpgradeHint": NoValues
  "agentCli.check": NoValues
  "agentCli.output": NoValues
  "agentCli.manual": NoValues
  "agentCli.running": NoValues
  "agentCli.succeeded": NoValues
  "agentCli.unchanged": NoValues
  "agentCli.cancelled": NoValues
  "agentCli.failed": NoValues
  "agentCli.current": NoValues
  "agentCli.available": NoValues
  "agentCli.appManaged": NoValues
  "agentCli.selfManaged": NoValues
  "agentCli.missing": NoValues
  "agentCli.unknown": NoValues
  "agentCli.latestUncompared": { version: unknown }
  "agentCli.updateTo": { version: unknown }
  "agentCli.uncheckedLatest": { checked: unknown; latest: unknown }
  "agentCli.uncheckedCurrent": { current: unknown; checked: unknown }
  "agentCli.rollback": NoValues
  "agentCli.rollbackTo": { checked: unknown }
  "agentCli.backendNotice": NoValues
  "agentCli.backendNoticeDetails": NoValues
  "agentCli.active": NoValues
  "agentCli.busy": NoValues
  "agentCli.daemonOutdated": NoValues
  "agentCli.changed": NoValues
  "agentCli.network": NoValues
  "agentCli.unchangedHint": NoValues
  "agentCli.unverified": NoValues
  "agentCli.timeout": NoValues
  "agentCli.disconnected": NoValues
  "agentCli.interrupted": NoValues
  "agentCli.failedHint": NoValues
  "sidebar.tasks": NoValues
  "sidebar.conversations": NoValues
  "sidebar.conversationsUnread": { count: number | string }
  "squad.readOnlyUnsupported": NoValues
  "squad.leaderReadOnly": NoValues
  "squad.developerRequired": NoValues
  "squad.memberDuplicate": NoValues
  "common.off": NoValues
  "language.interfaceLanguage": NoValues
  "language.description": NoValues
  "App.chooseOrCreateAGroupChat": NoValues
  "App.chooseOrCreateAConversation": NoValues
  "approvalChoiceText.thisRun": NoValues
  "approvalChoiceText.futureRunsInThisProject": NoValues
  "approvalChoiceText.futureRunsInAllProjects": NoValues
  "approvalChoiceText.futureRuns": NoValues
  "approvalChoiceText.expiresWhenTheAgentStopsOrRestarts": NoValues
  "approvalChoiceText.savedToThisProjectSClaudeSettingsLocal": NoValues
  "approvalChoiceText.savedToThisProjectSClaudeSettingsJson": NoValues
  "approvalChoiceText.savedToClaudeSettingsJsonForAllProjects": NoValues
  "approvalChoiceText.savedInTheAgentSRulesIncludingFuture": NoValues
  "approvalChoiceText.andItemsInTotal": { shown: unknown; value2: number | string }
  "approvalChoiceText.donTAskForCommandsStartingWith": { value1: unknown }
  "approvalChoiceText.neverAllow": { what: unknown }
  "approvalChoiceText.alwaysAskBefore": { what: unknown }
  "approvalChoiceText.donTAskBefore": { what: unknown }
  "approvalChoiceText.switchToMode": { value1: unknown }
  "approvalChoiceText.donTAskToAccess": { what: unknown }
  "approvalChoiceText.donTAskForThisCommand": NoValues
  "approvalChoiceText.donTAskToEdit": { what: unknown }
  "approvalChoiceText.donTAskToEditTheseFiles": NoValues
  "approvalChoiceText.neverAllowAccessTo": { what: unknown }
  "approvalChoiceText.additionalRulesSuggestedByTheAgent": NoValues
  "approvalChoiceText.deny": NoValues
  "approvalChoiceText.allowOnce": NoValues
  "approvalChoiceText.allow": NoValues
  "approvalChoiceText.denyAndRemember": NoValues
  "approvalChoiceText.allowAndRemember": NoValues
  "approvalChoiceText.denied": NoValues
  "approvalChoiceText.allowed": NoValues
  "attachmentImages.exceeds10mbAndWasNotAdded": { value1: unknown }
  "attention.agentExitedUnexpectedlyCodeSendAMessageTo": { value1: unknown }
  "attention.agentNeedsYourApprovalOrAnswer": NoValues
  "attention.agentFinishedThisTurnAndHasAQuestion": NoValues
  "attention.teamMemberNeedsYourApprovalOrAnswer": NoValues
  "attention.teamMemberFailed": NoValues
  "attention.turnFailed": NoValues
  "attention.modelUnavailable": NoValues
  "attention.credentialsInvalid": NoValues
  "attention.teamDeliveredForReview": NoValues
  "attention.agentFinishedThisTurn": NoValues
  "WatchedNotifications.needsAttention": { name: unknown }
  "WatchedNotifications.finishedAsking": { name: unknown }
  "WatchedNotifications.finished": { name: unknown }
  "WatchedNotifications.exited": { name: unknown; code: unknown }
  "WatchedNotifications.unknownCode": NoValues
  "WatchedNotifications.deliveredForReview": { name: unknown }
  "WatchedNotifications.failure": { name: unknown; what: unknown; why: unknown }
  "WatchedNotifications.memberFailed": NoValues
  "WatchedNotifications.agentFailed": NoValues
  "WatchedNotifications.modelUnavailable": NoValues
  "WatchedNotifications.credentialsInvalid": NoValues
  "WatchedNotifications.untitled": NoValues
  "WatchedNotifications.clickToSwitch": NoValues
  "browserActivity.openingPage": NoValues
  "browserActivity.readingPage": NoValues
  "browserActivity.interactingWithPage": NoValues
  "browserActivity.typing": NoValues
  "browserActivity.scrolling": NoValues
  "browserActivity.takingScreenshot": NoValues
  "browserActivity.managingTabs": NoValues
  "browserActivity.waitingForPage": NoValues
  "browserActivity.usingBrowser": NoValues
  "chatCommands.arguments": NoValues
  "chatNotices.claudeSUsageLimitWasReachedResets": { value1: unknown; time: unknown }
  "chatNotices.resetDate": { value1: unknown; value2: unknown }
  "chatState.listedToDos": { value1: unknown }
  "chatState.completed": { value1: unknown }
  "chatState.started": { value1: unknown }
  "chatState.addedItems": { value1: number | string }
  "codeRun.terminalIsNotReadyTryAgainShortly": NoValues
  "ActivityHeatmap.mon": NoValues
  "ActivityHeatmap.wed": NoValues
  "ActivityHeatmap.fri": NoValues
  "ActivityHeatmap.sun": NoValues
  "ActivityHeatmap.activity": NoValues
  "ActivityHeatmap.activeOnDaysOverThePastYearLongest": { active: number | string; longest: number | string }
  "ActivityHeatmap.taskRunsConversationTurnsQuickRequests": { value1: unknown; value2: unknown; value3: unknown; value4: unknown }
  "ActivityHeatmap.lessmore": { value1: unknown }
  "AgentModelPicker.model": NoValues
  "AgentModelPicker.loadingModels": NoValues
  "AgentModelPicker.agentDefaultModel": NoValues
  "AgentModelPicker.defaultOption": NoValues
  "AgentModelPicker.unlisted": NoValues
  "AgentModelPicker.refreshModels": NoValues
  "AgentModelPicker.refreshFailed": NoValues
  "AgentModelPicker.refreshingModels": NoValues
  "AgentPicker.chooseAgent": NoValues
  "AgentPicker.recommended": NoValues
  "AgentPicker.notInstalled": NoValues
  "AgentPicker.unspecified": NoValues
  "AgentPicker.agentCannotChangeNow": { value1: unknown }
  "AgentPicker.notSelected": NoValues
  "AgentQuota.mayBeOutdated": NoValues
  "AgentQuota.resets": { value1: unknown }
  "AgentQuota.limitReached": { value1: unknown; reset: unknown; stale: unknown }
  "AgentQuota.remaining": { value1: unknown }
  "AgentQuota.used": { used: unknown }
  "AgentQuota.usedUp": NoValues
  "AgentQuota.stillHasQuotaYouCanSwitchToIt": { value1: unknown; value2: unknown }
  "AgentQuota.youCanAlsoCancelAndUseTheClock": NoValues
  "AgentQuota.hasUsedItsQuotaStartWithAnyway": { value1: unknown; value2: unknown; value3: unknown; suggestion: unknown; later: unknown; value6: unknown }
  "ArchivedBar.thisIsArchivedAndCanOnlyBeViewed": { kind: string }
  "ArchivedBar.unarchive": NoValues
  "AutoArchiveSettings.automaticallyArchiveInactiveConversations": NoValues
  "AutoArchiveSettings.archiveConversationsWithNoRecentMessagesFindThem": NoValues
  "AutoArchiveSettings.inactivityPeriod": NoValues
  "AutoArchiveSettings.measuredFromTheLastMessageOrWhenYou": NoValues
  "AutoArchiveSettings.days": { each: number | string }
  "BackdropPicker.close": NoValues
  "BackdropPicker.fromSlackSTheme": { name: unknown }
  "BranchStatus.noGitBranch": NoValues
  "BranchStatus.detachedHead": { value1: unknown }
  "BranchStatus.copied": NoValues
  "BranchStatus.copyBranchName": NoValues
  "BranchStatus.noGit": NoValues
  "BranchStatus.detachedHead_145": { branch: unknown }
  "BranchStatus.detached": NoValues
  "BranchStatus.primaryProject": NoValues
  "BranchStatus.additionalProject": { value1: unknown }
  "BranchStatus.clean": NoValues
  "BranchStatus.changes": { value1: number | string }
  "BranchStatus.noUpstreamBranch": NoValues
  "BranchStatus.commitsAhead": { ahead: number | string }
  "BranchStatus.commitsBehind": { behind: number | string }
  "BranchStatus.upToDate": NoValues
  "BranchStatus.aheadBehindIsBasedOnTheLastFetched": NoValues
  "BranchStatus.primaryProjectViewGitStatus": { value1: unknown; value2: unknown; dirty: string }
  "BranchStatus.gitStatus": NoValues
  "BrowserActions.page": NoValues
  "BrowserActions.tab": NoValues
  "BrowserActions.selectedText": NoValues
  "BrowserActions.element": NoValues
  "BrowserActions.sendToChat": NoValues
  "BrowserActions.added": NoValues
  "BrowserActions.capturing": NoValues
  "BrowserActions.addContextHint": NoValues
  "BrowserActions.noSelection": NoValues
  "BrowserActions.capturePage": NoValues
  "BrowserActions.captureRegion": NoValues
  "BrowserActions.captureSelection": NoValues
  "BrowserActions.captureElement": NoValues
  "BrowserActions.pickElementHint": NoValues
  "BrowserActions.pickRegionHint": NoValues
  "BrowserActions.share": NoValues
  "BrowserActions.shared": NoValues
  "BrowserActions.sharedWith": { name: unknown }
  "BrowserActions.shareHint": NoValues
  "BrowserActions.chooseConversation": NoValues
  "BrowserActions.moreConversations": { count: unknown }
  "BrowserActions.stopSharing": NoValues
  "BrowserActions.shareConfirm": NoValues
  "BrowserActions.developerTools": NoValues
  "BrowserActions.diagnostics": NoValues
  "BrowserActions.openDevtools": NoValues
  "BrowserActions.closeDevtools": NoValues
  "BrowserActions.console": NoValues
  "BrowserActions.network": NoValues
  "BrowserActions.status": NoValues
  "BrowserActions.method": NoValues
  "BrowserActions.duration": NoValues
  "BrowserActions.requestDetails": NoValues
  "BrowserActions.chooseRequest": NoValues
  "BrowserActions.loadingDetails": NoValues
  "BrowserActions.requestHeaders": NoValues
  "BrowserActions.requestBody": NoValues
  "BrowserActions.responseHeaders": NoValues
  "BrowserActions.responseBody": NoValues
  "BrowserActions.noNetwork": NoValues
  "BrowserActions.noConsole": NoValues
  "BrowserActions.diagnosticsHint": NoValues
  "BrowserActions.debugging": NoValues
  "BrowserActions.bodyUnavailable": NoValues
  "BrowserActions.bodyBinary": NoValues
  "BrowserActions.bodyLarge": NoValues
  "BrowserActions.bodyPending": NoValues
  "BrowserActions.bodyTruncated": NoValues
  "BrowserBookmarks.bookmarks": NoValues
  "BrowserBookmarks.bookmarkThisPage": NoValues
  "BrowserBookmarks.removeBookmark": NoValues
  "BrowserBookmarks.deleteBookmark": { title: unknown }
  "BrowserBookmarks.searchBookmarks": NoValues
  "BrowserBookmarks.noBookmarksYet": NoValues
  "BrowserBookmarks.noMatchingBookmarks": NoValues
  "BrowserBookmarks.moreBookmarks": { count: unknown }
  "BrowserBookmarks.importFromOtherBrowsers": NoValues
  "BrowserBookmarks.importBookmarks": NoValues
  "BrowserBookmarks.lookingForBrowsers": NoValues
  "BrowserBookmarks.noBrowserBookmarksFound": NoValues
  "BrowserBookmarks.profileCount": { profile: unknown; count: unknown }
  "BrowserBookmarks.fromHtmlFile": NoValues
  "BrowserBookmarks.safariFirefoxExport": NoValues
  "BrowserBookmarks.importedCount": { added: unknown; skipped: unknown }
  "BrowserBookmarks.couldNotReadBookmarks": NoValues
  "BrowserBookmarks.backToBookmarks": NoValues
  "BrowserHistory.frequentPages": NoValues
  "BrowserHistory.visits": { count: unknown }
  "BrowserHistory.searchHistory": NoValues
  "BrowserHistory.noMatchingPages": NoValues
  "BrowserHistory.noPagesYet": NoValues
  "BrowserHistory.includeAgents": NoValues
  "BrowserHistory.deleteEntry": { title: unknown }
  "BrowserHistory.clearHistory": NoValues
  "BrowserHistory.confirmClear": NoValues
  "BrowserHistory.cancel": NoValues
  "BrowserHistory.suggestions": NoValues
  "BrowserPanel.dialogFrom": { site: unknown }
  "BrowserPanel.dialogNoSite": NoValues
  "BrowserPanel.dialogOk": NoValues
  "BrowserPanel.dialogCancel": NoValues
  "BrowserPanel.dialogStop": NoValues
  "BrowserPanel.dialogMissed": { text: unknown }
  "BrowserPanel.waitingFor": { address: unknown }
  "BrowserPanel.newTab": NoValues
  "BrowserPanel.closeTab": { value1: unknown }
  "BrowserPanel.youAreInControl": NoValues
  "BrowserPanel.agentIsInControl": NoValues
  "BrowserPanel.loadingPage": NoValues
  "BrowserPanel.keyboardInputGoesToThePage": NoValues
  "BrowserPanel.watching": NoValues
  "BrowserPanel.phone390844": NoValues
  "BrowserPanel.tablet7681024": NoValues
  "BrowserPanel.desktop1280800": NoValues
  "BrowserPanel.wide19201080": NoValues
  "BrowserPanel.matchPanel": NoValues
  "BrowserPanel.pageMatchesPanelSize": NoValues
  "BrowserPanel.setByAgent": NoValues
  "BrowserPanel.pageSize": NoValues
  "BrowserPanel.pagesAreDisplayedInTheAntumiApp": NoValues
  "BrowserPanel.tabOfConversation": { value1: unknown; value2: unknown }
  "BrowserPanel.tabOwnerTooltip": { value1: unknown; value2: unknown }
  "BrowserPanel.conversation": NoValues
  "BrowserPanel.theBrowserRunsInTheAntumiAppCore": NoValues
  "BrowserPanel.isConnectingToTheBrowser": { value1: unknown }
  "BrowserPanel.connecting": NoValues
  "BrowserPanel.browserError": { value1: unknown }
  "BrowserPanel.unknownError": NoValues
  "BrowserPanel.back": NoValues
  "BrowserPanel.forward": NoValues
  "BrowserPanel.reload": NoValues
  "BrowserPanel.address": NoValues
  "BrowserPanel.attachScreenshotToChat": NoValues
  "BrowserPanel.saveScreenshotAsImage": NoValues
  "BrowserPanel.returnControlToAgent": NoValues
  "BrowserPanel.escToReturnToAppShiftEscTo": NoValues
  "BrowserPanel.noPagesInThisChat": NoValues
  "BrowserPanel.noTabsOpenYet": NoValues
  "BrowserPanel.permissionRefusedSinceShared": NoValues
  "BrowserPanel.pageCrashed": NoValues
  "BrowserSidePanel.browser": NoValues
  "BrowserSidePanel.restore": NoValues
  "BrowserSidePanel.maximize": NoValues
  "BrowserSidePanel.hideBrowser": NoValues
  "BrowserSidePanel.hideBrowserKeepsRunning": NoValues
  "PanelWindow.openSeparate": NoValues
  "PanelWindow.openSeparateHint": NoValues
  "PanelWindow.returnToMain": NoValues
  "PanelWindow.returnToMainHint": NoValues
  "PanelWindow.openFailed": NoValues
  "PanelWindow.sendFailed": NoValues
  "ChatBrowserWindow.browserActionCompleted": NoValues
  "ChatBrowserWindow.browserActionFailed": NoValues
  "ChatBrowserWindow.browserActionDenied": NoValues
  "ChatBrowserWindow.browserActionInterrupted": NoValues
  "ChatBrowserWindow.closed": NoValues
  "ChatBrowserWindow.closedTab": { title: unknown }
  "ChatBrowserWindow.openTab": { title: unknown }
  "ChatBrowserWindow.openInPanel": NoValues
  "backgroundWork.badge": NoValues
  "backgroundWork.limitAt": { time: unknown }
  "backgroundWork.limitIn": { time: unknown }
  "backgroundWork.stoppedAtLimit": { time: unknown }
  "backgroundWork.stoppedAtTheLimit": NoValues
  "backgroundWork.ranFor": { time: unknown }
  "backgroundWork.listTitle": NoValues
  "backgroundWork.listHint": NoValues
  "backgroundWork.stop": NoValues
  "backgroundWork.stopping": NoValues
  "backgroundWork.stopNamed": { name: unknown }
  "backgroundWork.stoppedByYou": NoValues
  "ChatBrowserCard.viewFullPageScreenshot": NoValues
  "ChatBrowserCard.viewScreenshot": NoValues
  "ChatBrowserCard.fullPageScreenshotClickToView": NoValues
  "ChatBrowserCard.imageIsNoLongerAvailable": { path: unknown }
  "ChatBrowserCard.viewImage": { path: unknown }
  "ChatBrowserCard.open": NoValues
  "ChatBrowserCard.browserActions": { value1: unknown }
  "ChatCodeRun.runInThisConversationSTerminal": NoValues
  "ChatCodeRun.pasteIntoThisConversationSTerminalThenPress": NoValues
  "ChatCodeRun.run": NoValues
  "ChatCodeRun.pasteIntoTerminal": NoValues
  "ChatCodeRun.moreRunOptions": NoValues
  "ChatCodeRun.runOptions": NoValues
  "ChatCodeRun.pasteOnlyPressEnterAfterReviewing": NoValues
  "ChatCommandMenu.loading": NoValues
  "ChatCommandMenu.myCommands": NoValues
  "ChatCommandMenu.slashCommands": NoValues
  "ChatCommandMenu.commands": { agentLabel: number | string }
  "ChatCommandMenu.skills": NoValues
  "ChatCommandMenu.completeOrClose": { tab: unknown; esc: unknown }
  "ChatCommandMenu.navigateSelectCompleteClose": { value1: unknown; value2: unknown; value3: unknown; value4: unknown }
  "ChatContextMenu.fileNotFound": NoValues
  "ChatContextMenu.cannotAccessFile": NoValues
  "ChatContextMenu.translationOfSelection": NoValues
  "ChatContextMenu.chatContent": NoValues
  "ChatContextMenu.translate": NoValues
  "ChatContextMenu.copySelection": NoValues
  "ChatContextMenu.copyContent": NoValues
  "ChatContextMenu.copyCode": NoValues
  "ChatContextMenu.copyLink": NoValues
  "ChatContextMenu.showInFileManager": NoValues
  "ChatContextMenu.findingFile": NoValues
  "ChatContextMenu.nothingToCopy": NoValues
  "ChatContextMenu.translateTo": { value1: unknown; value2: unknown }
  "ChatContextMenu.translatedBy": { value1: unknown }
  "ChatContextMenu.translating": { value1: unknown }
  "ChatContextMenu.copyTranslation": NoValues
  "ChatContextMenu.retry": NoValues
  "ChatContextMenu.askHelper": NoValues
  "ChatContextMenu.openHelper": NoValues
  "ChatDiagram.viewImage": NoValues
  "ChatDiagram.viewSource": NoValues
  "ChatDiagram.mermaidDiagram": NoValues
  "ChatDiagram.couldNotRenderDiagramSource": { value1: unknown }
  "ChatDiagram.boxDiagram": NoValues
  "ChatDiagram.zoomDiagram": NoValues
  "ChatDiagram.actualSize": NoValues
  "ChatDiagram.actualSizeShortcut": NoValues
  "ChatDiagram.fitWidth": NoValues
  "ChatDiagram.fitWindow": NoValues
  "ChatDiagram.fitWindowShortcut": NoValues
  "ChatDiagram.fitWidthLabel": NoValues
  "ChatDiagram.fitWidthShortcut": NoValues
  "ChatDiagram.downloadSvg": NoValues
  "ChatDiagram.minimapLabel": NoValues
  "ChatDiagram.viewerHint": NoValues
  "ChatDiagram.clickToZoom": NoValues
  "ChatDock.filesChanged": { value1: number | string }
  "ChatDock.question": { value1: unknown }
  "ChatDock.requestsAwaitingYourResponse": NoValues
  "ChatDock.scheduled": { value1: unknown }
  "ChatDock.manageSchedule": NoValues
  "ChatDock.handlePlanNow": NoValues
  "ChatDock.handlePlanNowHint": NoValues
  "ChatDock.cancelSchedule": NoValues
  "ChatDock.draft": { draft: unknown }
  "ChatDock.replyInThisPane": NoValues
  "ChatDock.previousMessage": NoValues
  "ChatFind.searchThisChat": NoValues
  "ChatFind.searchCurrentChat": NoValues
  "ChatFind.searchTemporarilyExpandsFoldedContentAndLoadsEarlier": NoValues
  "ChatFind.loading": NoValues
  "ChatFind.previousResult": NoValues
  "ChatFind.previousResultShiftEnter": NoValues
  "ChatFind.nextResult": NoValues
  "ChatFind.nextResultEnter": NoValues
  "ChatFind.closeSearch": NoValues
  "ChatFind.closeSearchEsc": NoValues
  "ChatFind.failedToLoadEarlierMessages": { link: MessageTag }
  "ChatFontPicker.cannotReadSystemFontsEnterAFontName": NoValues
  "ChatFontPicker.searchFontsEnterToSelectTheFirst": NoValues
  "ChatFontPicker.searchFonts": NoValues
  "ChatFontPicker.loadingSystemFonts": NoValues
  "ChatFontPicker.use": { typed: unknown }
  "ChatFontPicker.noMatchingFonts": NoValues
  "ChatFontPicker.system": NoValues
  "ChatFontPicker.serif": NoValues
  "ChatFontPicker.other": NoValues
  "ChatFontPicker.chooseFont": NoValues
  "ChatFontPicker.chooseChatFont": NoValues
  "ChatHandoff.stopTheCurrentAndHandOffTo": { value1: unknown; value2: unknown }
  "ChatHandoff.permissionMode": NoValues
  "ChatHandoff.thisCoreCannotHandOffImagesYet": NoValues
  "ChatHandoff.keepsProvider": { value1: unknown }
  "ChatHandoff.ownAccountInstead": { value1: unknown }
  "ChatImages.upToImagesPerMessage": { MAX_CHAT_IMAGES: number | string }
  "ChatImages.addContent": NoValues
  "ChatImages.addImages": NoValues
  "ChatImages.addFiles": NoValues
  "ChatImages.youCanAlsoPasteOrDragThemInto": NoValues
  "ChatImages.zoomIn": NoValues
  "ChatImages.copyImage": NoValues
  "ChatImages.failedToCopyImage": NoValues
  "ChatImages.removeImage": NoValues
  "ChatImages.uploadingImages": { uploading: number | string }
  "chatMentions.pastedText": { lines: number | string }
  "ChatMentionField.removeFile": { name: unknown }
  "composerFiles.pasteLost": NoValues
  "composerFiles.pasteKeptAsText": NoValues
  "ChatMarkdown.fileNotFound": { value1: unknown }
  "ChatMarkdown.preview": { value1: unknown; value2: unknown }
  "ChatMarkdown.showIn": { value2: unknown; FILE_MANAGER: unknown }
  "ChatMarkdown.imageIsNoLongerAvailable": { value1: unknown }
  "ChatMarkdown.viewImage": { value1: unknown }
  "ChatMarkdown.image": { value1: unknown }
  "ChatMentionMenu.categories": NoValues
  "ChatMentionMenu.files": NoValues
  "ChatMentionMenu.projects": NoValues
  "ChatMentionMenu.conversations": NoValues
  "ChatMentionMenu.matchingResults": NoValues
  "ChatMentionMenu.searching": NoValues
  "ChatMentionMenu.noProject": NoValues
  "ChatMentionMenu.noMatches": NoValues
  "ChatMentionMenu.project": NoValues
  "ChatMentionMenu.navigateReferenceOpenFolderClose": { value1: unknown; value5: unknown; value2: unknown; value3: unknown; value4: unknown }
  "ConversationReference.unavailable": NoValues
  "ChatMessageList.yourSentMessages": NoValues
  "ChatOptionsBar.defaultEffort": NoValues
  "ChatOptionsBar.none": NoValues
  "ChatOptionsBar.minimal": NoValues
  "ChatOptionsBar.low": NoValues
  "ChatOptionsBar.medium": NoValues
  "ChatOptionsBar.high": NoValues
  "ChatOptionsBar.extraHigh": NoValues
  "ChatOptionsBar.maximum": NoValues
  "ChatOptionsBar.ultra": NoValues
  "ChatOptionsBar.persistent": NoValues
  "ChatOptionsBar.persistentHint": NoValues
  "ChatOptionsBar.contextTokens": { value1: number | string }
  "ChatOptionsBar.context": { value1: unknown; value2: unknown; value3: unknown }
  "ChatOptionsBar.appliesWhenYouSendTheNextMessage": NoValues
  "ChatOptionsBar.readOnly": NoValues
  "ChatOptionsBar.readOnlyCoordination": NoValues
  "ChatOptionsBar.useThisSquadSConfiguration": NoValues
  "ChatOptionsBar.changeModelAndReasoningEffortAfterThisTurn": NoValues
  "ChatOptionsBar.switchingPermission": NoValues
  "ChatOptionsBar.permissionUnavailableInSession": NoValues
  "ChatOptionsBar.squadMemberModeThisRun": NoValues
  "ChatPicker.defaultModel": NoValues
  "ChatPicker.modelAndReasoningEffort": NoValues
  "ChatPicker.model": { modelLabel: unknown; value2: unknown }
  "ChatPicker.reasoningEffort": { effortLabel: unknown }
  "ChatPicker.reasoningEffort_373": NoValues
  "ChatPicker.searchModels": NoValues
  "ChatPicker.noMatchingModels": NoValues
  "ChatPlan.scheduleApproval": NoValues
  "ChatPlan.scheduleApprovalOfThisPlan": NoValues
  "ChatPlan.approveAndStartWhenDueWithoutWaitingFor": NoValues
  "ChatPlan.implementPlanAskBeforeEachAction": NoValues
  "ChatPlan.implementPlanAcceptEditsAutomatically": NoValues
  "ChatPlan.continuePlanning": NoValues
  "ChatPlan.notExecuted": NoValues
  "ChatPlan.automaticMode": NoValues
  "ChatPlan.runSafeActionsDirectlyAskBeforeRiskyOnes": NoValues
  "ChatPlan.acceptEditsAutomatically": NoValues
  "ChatPlan.editFilesDirectlyAskBeforeRunningCommands": NoValues
  "ChatPlan.askEachTime": NoValues
  "ChatPlan.askBeforeEditingFilesOrRunningCommands": NoValues
  "ChatPlan.allowEverything": NoValues
  "ChatPlan.askNothingUseOnlyWhenYouTrustThis": NoValues
  "ChatPlan.awaitingYourApproval": NoValues
  "ChatPlan.implementPlan": { value1: unknown }
  "ChatPlan.run": { value1: unknown; value2: unknown }
  "ChatPlan.choosePermissionsForExecution": NoValues
  "ChatPlan.executionPermissions": NoValues
  "ChatPlan.planAwaitingApprovalViewOnTheRightRespond": NoValues
  "ChatPlan.planView": { value1: unknown }
  "ChatPlan.implementPlan_396": NoValues
  "ChatPlan.implementPlanAskBeforeEditingFilesOrRunning": NoValues
  "ChatPlan.implementPlanAcceptFileEditsAutomatically": NoValues
  "ChatPlan.savePlanFirstExecuteAfterDependenciesFinish": NoValues
  "ChatPlan.stopWithoutExecuting": NoValues
  "ChatPlan.execute": NoValues
  "ChatPlan.startSquadDevelopment": NoValues
  "ChatPlan.savePlan": NoValues
  "ChatPlan.stop": NoValues
  "ChatPlan.planAwaitingYourApproval": { value1: unknown; value2: unknown; value3: unknown; value4: unknown }
  "ChatPlan.fullPlanOnTheRight": NoValues
  "ChatPlan.viewFullPlanInInspector": NoValues
  "ChatPlan.assignToSquad": NoValues
  "ChatPlan.thisPlan": NoValues
  "ChatPlan.afterApprovalTheLeaderAssignsWorkToMembers": { value1: unknown }
  "ChatPlan.teamUnavailable": NoValues
  "ChatPlan.chooseAgain": NoValues
  "ChatPlan.dependenciesAreUnfinishedSaveThePlanNowThen": NoValues
  "ChatPlan.collapse": NoValues
  "ChatPlan.expandAll": NoValues
  "ChatPlan.howToRespond": NoValues
  "ChatPlan.continuePlanningTellAgentWhatToChange": NoValues
  "ChatPlan.continuePlanningWithCommentsAddMoreIfNeeded": { value1: number | string }
  "ChatPlan.continuePlanningTellAgentWhatToChangeOptional": NoValues
  "ChatPlan.assignPlanTo": { value1: unknown }
  "ChatPlan.squad": NoValues
  "ChatPlan.savePlanFirstAssignToSquadLater": NoValues
  "ChatPlan.numberKeysToSelectEnterToSubmitEsc": NoValues
  "ChatPlan.copyMarkdown": NoValues
  "ChatPlan.downloadMarkdown": NoValues
  "ChatPlan.agentHasNotProposedAPlanYet": NoValues
  "ChatPlan.planVersions": NoValues
  "ChatPlan.version": { version: unknown }
  "ChatPlan.version_427": { value1: unknown; value2: unknown }
  "ChatPlan.confirmBelowTheChat": NoValues
  "ChatPlan.commentsToContinuePlanning": { comments: number | string }
  "ChatPlan.commentsInComposer": { comments: number | string }
  "ChatPlan.thisPlanIsEmpty": NoValues
  "Schedules.unattendedWidenedTitle": NoValues
  "Schedules.unattendedWidened": NoValues
  "Schedules.unattendedWidenedLater": NoValues
  "Schedules.careful": NoValues
  "ChatPreviewCard.viewImage": { label: unknown }
  "ChatPreviewCard.reload": NoValues
  "ChatPreviewCard.openInBrowser": NoValues
  "ChatPreviewCard.openAtFullSizeInTheBuiltIn": NoValues
  "ChatPreviewCard.showFile": NoValues
  "ChatPreviewCard.couldNotDisplayThisFile": NoValues
  "ChatPreviewCard.preparingPreview": NoValues
  "ChatPreviewSet.images": { count: number | string }
  "ChatPreviewSet.pages": { count: number | string }
  "ChatPreviewSet.files": { count: number | string }
  "ChatPreviewSet.layout": NoValues
  "ChatPreviewSet.sideBySide": NoValues
  "ChatPreviewSet.wipe": NoValues
  "ChatPreviewSet.oneAtATime": NoValues
  "ChatPreviewSet.tiled": NoValues
  "ChatPreviewSet.more": NoValues
  "ChatPreviewSet.position": { label: unknown; index: unknown; count: unknown }
  "ChatProjects.thisCoreCannotChangeConversationProjectsYet": NoValues
  "ChatProjects.changeTaskProjectsInTaskDetails": NoValues
  "ChatProjects.appliesWhenTheMenuClosesAgentRestartsIn": NoValues
  "ChatProjects.conversationProjects": { value1: unknown }
  "ChatProjects.primaryProject": { primary: unknown }
  "ChatProjects.conversationProjects_445": NoValues
  "ChatProjects.primaryProjectFixedAfterConversationStarts": NoValues
  "ChatProjects.additionalProjects": NoValues
  "ChatProjects.chooseFolder": NoValues
  "ChatProjects.noRecentProjects": NoValues
  "ChatProjects.addProject": NoValues
  "ChatProjects.addProjectWhenIdle": NoValues
  "ChatProjects.addProjectConfirmation": { project: unknown; path: unknown }
  "ChatQuoteCards.quotedPassage": NoValues
  "ChatQuoteCards.commentOnThisPassageOptional": NoValues
  "ChatQuoteCards.commentOnThisQuote": NoValues
  "ChatQuoteCards.addNote": NoValues
  "ChatQuoteCards.removeQuote": NoValues
  "ChatQuoteCards.remove": NoValues
  "ChatRequestCards.allowForThisConversation": NoValues
  "ChatRequestCards.allowOnce": NoValues
  "ChatRequestCards.allowInThisConversation": NoValues
  "ChatRequestCards.allowSiteAlways": NoValues
  "ChatRequestCards.allowedSiteAlways": NoValues
  "ChatRequestCards.runOnce": NoValues
  "ChatRequestCards.allowTerminalCommandsForThisConversation": NoValues
  "ChatRequestCards.allowedDoNotAskAgainInThisConversation": NoValues
  "ChatRequestCards.cancelled": NoValues
  "ChatRequestCards.agentAsksAnswerBelow": { value1: unknown }
  "ChatRequestCards.approvalNeededRespondBelow": { what: unknown }
  "ChatRequestCards.agentWantsToOpen": { value1: unknown }
  "ChatRequestCards.agentWantsToRunInTheTerminal": { value1: unknown }
  "ChatRequestCards.approvalNeeded": { value1: unknown }
  "ChatRequestCards.whyAgentIsAsking": { value1: unknown }
  "ChatRequestCards.runInATabInAntumiSTerminal": { value1: unknown }
  "ChatRequestCards.directory": { value1: unknown }
  "ChatRequestCards.denyWithAReason": NoValues
  "ChatRequestCards.denyAndTellAgentWhyOptional": NoValues
  "ChatRequestCards.noRuleCanBeSavedForThisRequest": NoValues
  "ChatRequestCards.memberModeFollowsCaller": { mode: unknown }
  "ChatRequestCards.memberModePicked": { mode: unknown }
  "ChatRequestCards.memberModeFromAgent": { mode: unknown }
  "ChatRequestCards.memberModeFenced": { mode: unknown }
  "ChatRequestCards.memberModeFixed": { mode: unknown }
  "ChatRequestCards.numberKeysToSelectEnterToSubmit": NoValues
  "ChatRequestCards.viewContent": NoValues
  "ChatRequestCards.documentSummary": { lines: number | string; chars: number | string }
  "ChatRequestCards.documentSummaryTruncated": { lines: number | string; chars: number | string }
  "ChatRequestCards.question": NoValues
  "ChatRequestCards.additionalNotes": { value1: unknown }
  "ChatRequestCards.replyDirectly": { value1: unknown }
  "ChatRequestCards.agentHasNotPausedYourAnswerWillBe": NoValues
  "ChatRequestCards.additionalNotesForAgentAppendedToEachAnswer": NoValues
  "ChatRequestCards.additionalNotes_480": NoValues
  "ChatRequestCards.answerAllQuestionsInYourOwnWordsEnter": NoValues
  "ChatRequestCards.replyDirectly_482": NoValues
  "ChatRequestCards.selectMultiple": NoValues
  "ChatRequestCards.otherWriteYourOwn": NoValues
  "ChatRequestCards.writeYourAnswerEnterToContinue": NoValues
  "ChatRequestCards.otherAnswerFor": { value1: unknown }
  "ChatRequestCards.skip": { value1: unknown }
  "ChatRequestCards.previous": NoValues
  "ChatRequestCards.submit": { value1: unknown }
  "ChatRequestCards.questionsUnanswered": { unanswered: number | string }
  "ChatRequestCards.next": NoValues
  "ChatRequestCards.answeredQuestions": { count: number | string }
  "ChatRequestCards.answeredQuestion": NoValues
  "ChatRequestCards.answeredWithoutSelectingOptions": NoValues
  "ChatRequestCards.skippedQuestions": { count: number | string }
  "ChatRequestCards.skippedQuestion": NoValues
  "ChatRequestCards.customAnswer": NoValues
  "ChatSubagents.stillRunningItsReportWillAppearHereWhen": NoValues
  "ChatSubagents.unfinished": NoValues
  "ChatSubagents.done": NoValues
  "ChatSubagents.took": { value1: unknown }
  "ChatSubagents.tookS": { value1: unknown }
  "ChatSubagents.tools": { value1: number | string }
  "ChatSubagents.subAgent": { value1: unknown }
  "ChatSubagents.instructions": NoValues
  "ChatSubagents.result": NoValues
  "ChatSubagents.stillRunning": NoValues
  "ChatSubagents.noResult": NoValues
  "ChatSubagents.mainAgent": NoValues
  "ChatSubagents.dispatched": { value1: unknown; value2: unknown; value3: unknown }
  "ChatSubagents.running": { running: unknown }
  "ChatSubagents.unfinished_512": { broken: unknown }
  "ChatTodos.currentStep": NoValues
  "ChatTodos.allStepsCompleted": NoValues
  "ChatTodos.completed": NoValues
  "ChatTodos.inProgress": NoValues
  "ChatTodos.notStarted": NoValues
  "ChatTodos.agentToDos": NoValues
  "ChatToolCard.failed": NoValues
  "ChatToolCard.interrupted": NoValues
  "ChatToolCard.moreCharacters": { value1: unknown; value2: unknown }
  "ChatToolCard.exitCode": { code: unknown }
  "ChatToolCard.create": NoValues
  "ChatToolCard.delete": NoValues
  "ChatToolCard.edit": NoValues
  "ChatToolCard.times": { value1: number | string }
  "ChatToolCard.attempt": { value1: unknown; value2: unknown; value3: unknown }
  "ChatToolCard.errors": { value1: unknown }
  "ChatToolCard.denied": { value1: unknown }
  "ChatToolCard.interrupted_530": { value1: unknown }
  "ChatToolCard.viewInTerminalPanel": NoValues
  "ChatUsageLimit.quotaExhaustedResuming": NoValues
  "ChatUsageLimit.quotaExhaustedResumed": NoValues
  "ChatUsageLimit.quotaExhaustedResumedAt": { value1: unknown }
  "ChatUsageLimit.quotaExhaustedAutoResumeAt": { value1: unknown }
  "ChatUsageLimit.quotaRestored": NoValues
  "ChatUsageLimit.quotaExhausted": NoValues
  "ChatUsageLimit.quotaExhaustedResets": { value1: unknown }
  "ChatUsageLimit.retrying": NoValues
  "ChatUsageLimit.willResumeAtUnattendedInMode": { time: unknown; value2: unknown }
  "ChatUsageLimit.willResumeWhenQuotaResetsUnattendedInMode": { value2: unknown }
  "ChatUsageLimit.willAutoResumeAt": { value1: unknown }
  "ChatUsageLimit.quotaResets": { value1: unknown }
  "ChatUsageLimit.quotaResetTimeIsUnknown": NoValues
  "ChatUsageLimit.conversationQuotaExhausted": NoValues
  "ChatUsageLimit.workbuddyRateLimited": NoValues
  "ChatUsageLimit.limitResetsAt": { time: unknown }
  "ChatUsageLimit.autoResumeStopped": NoValues
  "ChatUsageLimit.lastResumeFailed": { value1: unknown }
  "ChatUsageLimit.autoResumeWhenQuotaResets": { value1: unknown }
  "ChatUsageLimit.viewInSchedules": NoValues
  "ChatUsageLimit.retryNow": NoValues
  "ChatWorking.runningTools": NoValues
  "ChatWorking.writingReply": NoValues
  "ChatWorking.waitingForYourAnswer": NoValues
  "ChatWorking.processing": NoValues
  "ChatWorking.subAgents": { value1: unknown }
  "ChatWorking.commands": { value1: number | string }
  "ChatWorking.background": { out: unknown }
  "ChatWorking.runningInBackground": { out: unknown }
  "ChatWorking.inProgressSuffix": NoValues
  "CjkFontPicker.default": NoValues
  "CodeFontPicker.chooseCodeFont": NoValues
  "CommitMessageButton.useThisAgentSSmallModelToDraft": NoValues
  "CommitMessageButton.generating": NoValues
  "CommitMessageButton.generateCommitMessage": NoValues
  "ConversationActions.savedAgentUnavailable": NoValues
  "ConversationActions.onlyWasFoundOnThisComputerInstallAnother": { value1: unknown }
  "ConversationActions.deleteThisConversationAndItsChatHistoryProject": NoValues
  "ConversationActions.actionsForConversation": { value1: unknown }
  "ConversationActions.openInRightSplitPane": NoValues
  "ConversationActions.openInOtherPane": NoValues
  "ConversationActions.click": { PRIMARY_KEY_LABEL: unknown }
  "ConversationActions.unpin": NoValues
  "ConversationActions.pin": NoValues
  "ConversationActions.rename": NoValues
  "ConversationActions.copyConversationId": NoValues
  "ConversationActions.newWithSameConfiguration": NoValues
  "ConversationActions.handOff": NoValues
  "ConversationActions.stopConversation": NoValues
  "ConversationActions.restartConversation": NoValues
  "ConversationActions.archive": NoValues
  "ConversationActions.waitUntilTheAgentFinishesThisTurn": NoValues
  "ConversationActions.deleteConversation": NoValues
  "ConversationActions.archiveThisConversationWithItsWorktree": NoValues
  "ConversationActions.deleteThisConversationWithItsWorktree": NoValues
  "ConversationActions.alsoCleanItsWorktree": NoValues
  "ConversationActions.archiveThisConversationWithDelegateWorktrees": NoValues
  "ConversationActions.archiveThisConversationWithTerminals": NoValues
  "ConversationActions.alsoStopItsTerminals": { count: number | string }
  "ConversationActions.delegatesStillRunning": { count: number | string }
  "ConversationActions.stopsItsTerminals": { count: number | string }
  "ConversationActions.dispatchedKeepRunning": { count: number | string }
  "ConversationActions.alsoCleanWorktrees": { count: unknown }
  "ConversationActions.alsoDeletesItsDelegates": { count: unknown }
  "ConversationActions.archiveAllInProject": NoValues
  "ConversationActions.deleteAllInProject": NoValues
  "ConversationActions.archiveConversations": { count: number | string }
  "ConversationActions.deleteConversations": { count: number | string }
  "ConversationActions.alsoCleanTheirWorktrees": { count: number | string }
  "ConversationList.renameProject": NoValues
  "ConversationList.projectName": NoValues
  "ConversationList.moveToProject": NoValues
  "ConversationList.moveToProjectConfirm": { value1: unknown; value2: unknown }
  "ConversationList.noGrouping": NoValues
  "ConversationList.agent": NoValues
  "ConversationList.runStatus": NoValues
  "ConversationList.recentActivity": NoValues
  "ConversationList.created": NoValues
  "ConversationList.manualOrder": NoValues
  "ConversationList.title": NoValues
  "ConversationList.running": NoValues
  "ConversationList.groupAwaiting": { count: unknown }
  "ConversationList.groupUnseen": { count: unknown }
  "ConversationList.groupFailed": { count: unknown }
  "ConversationList.groupRunning": { count: unknown }
  "ConversationList.stopped": NoValues
  "ConversationList.pinned": NoValues
  "ConversationList.groupAndSortConversations": NoValues
  "ConversationList.density": NoValues
  "ConversationList.comfortable": NoValues
  "ConversationList.compact": NoValues
  "ConversationList.show": NoValues
  "ConversationList.kindsAll": NoValues
  "ConversationList.kindsConversations": NoValues
  "ConversationList.kindsDiscussions": NoValues
  "ConversationList.kindsTasks": NoValues
  "ConversationList.noStartedTasksYet": NoValues
  "ConversationList.showAllKinds": NoValues
  "ConversationList.noGroupChatsYet": NoValues
  "ConversationList.groupBy": NoValues
  "ConversationList.sortBy": NoValues
  "ConversationList.showArchived": { archived: unknown }
  "ConversationList.conversationTitle": NoValues
  "ConversationList.inPane": { value1: unknown }
  "ConversationList.conversations": NoValues
  "ConversationList.searchConversations": NoValues
  "ConversationList.groupAndSort": NoValues
  "ConversationList.newConversation": NoValues
  "ConversationList.titleProjectNameOrChatContent": NoValues
  "ConversationList.noConversationsYetClickAtTheTopRight": NoValues
  "ConversationList.noConversationsMatch": { needle: unknown }
  "ConversationList.newConversationIn": { value1: unknown }
  "ConversationList.archived": NoValues
  "ConversationList.archiveSort": NoValues
  "ConversationList.archived_718": { value1: unknown; value2: unknown }
  "ConversationList.showMore": { hidden: unknown }
  "ConversationList.showLess": NoValues
  "ConversationList.familyDelegated": { count: unknown }
  "ConversationList.familyForked": { count: number | string }
  "ConversationList.familyInvestigated": { count: number | string }
  "ConversationList.familyToggle": { value1: unknown }
  "ConversationList.childDelegated": NoValues
  "ConversationList.childForked": NoValues
  "ConversationList.childInvestigated": NoValues
  "ConversationList.delegatedFrom": { value1: unknown }
  "ConversationList.forkedFrom": { value1: unknown }
  "ConversationList.investigatedFrom": { value1: unknown }
  "ConversationList.forkedFromDeleted": NoValues
  "ConversationList.openSource": NoValues
  "ConversationBranches.switchedToAgentWillBeNotifiedWithYour": { branch: unknown }
  "ConversationBranches.thereAreUncommittedChangesCommitOrStashThem": { value1: unknown }
  "ConversationBranches.alsoUseThisDirectoryAndWillSeeDifferent": { count: number; value1: unknown }
  "ConversationBranches.conversation": { title: unknown }
  "ConversationBranches.searchBranchesEnterToSwitchToTheFirst": NoValues
  "ConversationBranches.searchBranches": NoValues
  "ConversationBranches.in": { value1: unknown }
  "ConversationBranches.noMatchingBranches": NoValues
  "ConversationBranches.newBranchNameEGFixLogin": NoValues
  "ConversationBranches.newBranchName": NoValues
  "ConversationBranches.createAndSwitch": NoValues
  "ConversationBranches.branchFromTheCurrentCommitCarryingUncommittedChanges": NoValues
  "ConversationBranches.commitMessageTitleOnTheFirstLineBlank": NoValues
  "ConversationBranches.commitMessageTitleOnTheFirstLineBlank_595": NoValues
  "ConversationBranches.commitMessage": NoValues
  "ConversationBranches.commitAllThenPush": NoValues
  "ConversationBranches.commitAllThenCommitPushPushes": NoValues
  "ConversationBranches.pushCommitsOnTo": { value2: number | string; value1: unknown; value3: unknown }
  "ConversationBranches.hasNoUpstreamItWillPushToOrigin": { value1: unknown }
  "ConversationBranches.uncommittedChangesWillNotBePushed": { value1: unknown }
  "ConversationBranches.switchBranch": NoValues
  "ConversationBranches.newBranch": NoValues
  "ConversationBranches.currentlyOn": { value1: unknown }
  "ConversationBranches.committedAndPushedTo": { value1: unknown; value2: unknown; value3: unknown }
  "ConversationBranches.committedNotPushedYet": { value1: unknown; value2: unknown }
  "ConversationBranches.committedAndPushedTo_608": { value1: unknown; value2: unknown }
  "ConversationBranches.committedNotPushedYet_609": { value1: unknown }
  "ConversationBranches.pushedTo": { value1: unknown; value2: unknown }
  "ConversationBranches.noCurrentBranch": NoValues
  "ConversationBranches.noChangesToCommit": NoValues
  "ConversationBranches.noCommitsToPush": NoValues
  "ConversationBranches.switch": { value1: unknown }
  "ConversationBranches.new": { value1: unknown }
  "ConversationBranches.writingCommitMessageThenCommitting": NoValues
  "ConversationBranches.switching": { branch: unknown }
  "ConversationBranches.pushing": { value1: unknown }
  "BranchHolder.inMainFolder": NoValues
  "BranchHolder.inConversation": { title: unknown }
  "BranchHolder.inArchivedConversation": { title: unknown }
  "BranchHolder.heldByConversation": { branch: unknown; title: unknown }
  "BranchHolder.heldByArchivedConversation": { branch: unknown; title: unknown }
  "BranchHolder.heldByMainFolder": { branch: unknown }
  "BranchHolder.heldElsewhere": { branch: unknown; folder: unknown }
  "BranchHolder.heldByArchivedConversationCleanable": { branch: unknown; title: unknown }
  "BranchHolder.cleanAndSwitch": NoValues
  "ConversationDraft.newConversation": NoValues
  "ConversationDraft.investigateIssue": NoValues
  "ConversationDraft.investigationContext": NoValues
  "ConversationDraft.chooseInvestigationAgent": NoValues
  "ConversationDraft.openIn": { value1: unknown }
  "ConversationDraft.stopInvestigatingThisIssue": NoValues
  "ConversationDraft.switchToRegularConversation": NoValues
  "ConversationDraft.greeting": { part: string }
  "ConversationDraft.askAgent": { agent: unknown }
  "ConversationDraft.chooseAnAgent": NoValues
  "ConversationDraft.agentReadsTheOriginalIssueAndInvestigatesIn": NoValues
  "ConversationDraft.usingTheConfigurationOfWithAFreshConversation": { value1: unknown }
  "ConversationDraft.newWorktree": { value1: unknown }
  "ConversationDraft.createABranchAndWorktreeForEachProject": NoValues
  "ConversationDraft.createABranchAndWorktreeFromEachProject": NoValues
  "ConversationDraft.firstMessage": NoValues
  "ConversationDraft.chooseAnAgentBelowFirst": NoValues
  "ConversationDraft.additionalInstructionsOptionalEnterToInvestigate": { send: unknown }
  "ConversationDraft.sendTheFirstMessageToEnterToSend": { value1: unknown; send: unknown }
  "ConversationDraft.readingIssueAndStarting": { value1: unknown }
  "ConversationDraft.creatingWorktreeAndStarting": { value1: unknown }
  "ConversationDraft.investigateEnter": NoValues
  "ConversationDraft.permissionSettingsLoading": NoValues
  "ConversationDraft.permissionBackendLoading": NoValues
  "ConversationDraft.permissionBackendFailed": NoValues
  "ConversationDraft.catalogFailed": NoValues
  "ConversationDraft.permissionCatalogFailed": NoValues
  "ConversationDraft.catalogSlow": NoValues
  "ConversationDraft.permissionCatalogSlow": NoValues
  "ConversationDraft.permissionSettingsFailed": NoValues
  "ConversationDraft.retryPermissionSettings": NoValues
  "ConversationDraft.accountChanged": NoValues
  "ConversationDraft.defaultPermissionFallback": { requested: unknown; agent: unknown; actual: unknown }
  "ConversationDraft.defaultPermissionFallbackWithDescription": { requested: unknown; agent: unknown; actual: unknown; description: unknown }
  "ConversationDraft.permissionModeSummary": { mode: unknown; description: unknown }
  "ConversationTip.referenceConversation": NoValues
  "ConversationTip.delegate": NoValues
  "ConversationTip.handOff": NoValues
  "ConversationTip.images": NoValues
  "ConversationTip.sendWays": { keys: unknown }
  "ConversationTip.sendToNewConversation": { keys: unknown }
  "ConversationTip.schedule": NoValues
  "ConversationInspector.loadingChanges": NoValues
  "ConversationInspector.thisConversationSProjectIsNotInA": NoValues
  "ConversationInspector.noStartingCommitWasRecordedForThisConversation": NoValues
  "ConversationInspector.commitsInThisConversation": NoValues
  "ConversationInspector.uncommittedChanges": NoValues
  "ConversationInspector.noUncommittedChanges": NoValues
  "ConversationInspector.youShareTheProjectDirectoryUncommittedChangesMay": NoValues
  "ConversationInspector.conversationInspector": NoValues
  "ConversationPeek.details": NoValues
  "ConversationPeek.agent": NoValues
  "ConversationPeek.status": NoValues
  "ConversationPeek.context": NoValues
  "ConversationPeek.projects": NoValues
  "ConversationPeek.noProject": NoValues
  "ConversationPeek.workspace": NoValues
  "ConversationPeek.branch": NoValues
  "ConversationPeek.detached": NoValues
  "ConversationPeek.changes": { count: number | string }
  "ConversationPeek.time": NoValues
  "ConversationPeek.createdUpdated": { created: unknown; updated: unknown }
  "DiscussionPeek.details": NoValues
  "DiscussionPeek.chair": NoValues
  "GuideView.guide": NoValues
  "GuideView.backToOverview": NoValues
  "ConversationSplit.rightPane": NoValues
  "ConversationStatus.newActivity": NoValues
  "CopyButton.copy": NoValues
  "DailyBars.count": NoValues
  "DailyBars.dailyTrends": NoValues
  "DailyBars.tasksconversationsquickRequests": { value1: unknown; value2: unknown; value3: unknown }
  "DailyBars.tasksConversationsQuickRequests": { value1: unknown; value2: unknown; value3: unknown; value4: unknown }
  "DashboardKpis.comparedWithPreviousDays": { range: number | string }
  "DashboardKpis.noDataForThePreviousDays": { range: number | string }
  "DashboardKpis.taskRuns": NoValues
  "DashboardKpis.agentRunsThatEndedInThisPeriod": NoValues
  "DashboardKpis.acceptanceRate": NoValues
  "DashboardKpis.shareOfReviewedRunsAcceptedDirectly": NoValues
  "DashboardKpis.onlyReviewsTooFewSamples": { value1: unknown }
  "DashboardKpis.medianDuration": NoValues
  "DashboardKpis.fromRunStartToDeliveryIncludingYourResponse": NoValues
  "DashboardKpis.totalTokens": NoValues
  "DashboardKpis.tokensReadAndWrittenByTaskRunsConversation": NoValues
  "DashboardKpis.conversationTurns": NoValues
  "DashboardKpis.completedConversationTurnsExcludingTaskChats": NoValues
  "DashboardKpis.failedInterrupted": NoValues
  "DashboardKpis.turnsEndingWithErrorsIncludingQuotaLimitsStopped": NoValues
  "DashboardKpis.ofTurns": { value1: unknown }
  "DashboardKpis.noTurns": NoValues
  "DashboardKpis.smallModelSavings": NoValues
  "DashboardKpis.estimatedAtApiListPricesModelPriceDifference": { value1: unknown }
  "DashboardKpis.about": { value1: unknown }
  "DashboardKpis.estimableRequests": { value1: unknown; value2: number | string }
  "DashboardKpis.tokensTheAgentsReadAndWrote": NoValues
  "DashboardKpis.pricedRequests": { share: unknown }
  "DashboardKpis.cacheHit": NoValues
  "DashboardKpis.shareOfInputReadFromTheCache": NoValues
  "DashboardKpis.cacheRead": { tokens: unknown }
  "DashboardPanel.days": { range: number | string }
  "DashboardPanel.taskStatus": NoValues
  "DashboardPanel.totalNow": { value1: unknown }
  "DashboardPanel.noTasksYet": NoValues
  "DashboardPanel.updated": { value1: unknown }
  "DashboardPanel.timeRange": NoValues
  "DashboardPanel.loading": NoValues
  "DashboardPanel.noRunHistoryYetCompletedTaskRunsConversation": NoValues
  "DashboardPanel.scanAndRefresh": NoValues
  "DashboardPanel.failed": NoValues
  "DependencyPicker.waitingForTasks": { value1: unknown; waiting: number | string }
  "DependencyPicker.clickToOpen": { status: unknown }
  "DependencyPicker.removeDependency": { value1: unknown }
  "DependencyPicker.addDependency": NoValues
  "DependencyPicker.searchTitleOrIdEnterToAddThe": NoValues
  "DependencyPicker.searchTasks": NoValues
  "DependencyPicker.noMatchingTasks": NoValues
  "DependencyPicker.noOtherTasksAvailableAsDependencies": NoValues
  "DependencyPicker.excludedTasksThatWouldCreateADependencyCycle": { looped: number | string }
  "DependencyPicker.addDependency_789": NoValues
  "DiffComments.commentOnLine": { line: unknown }
  "DiffComments.commentOnThisLineShiftClickAnotherLine": NoValues
  "DiffComments.quoteOnlyThisCode": NoValues
  "DiffComments.removeComment": NoValues
  "DiffComments.commentOnLine_794": { line: unknown }
  "DiffComments.commentOnTheseLines": NoValues
  "DiffComments.reselectLines": NoValues
  "DiffComments.comments": NoValues
  "DiffComments.commentsInTheComposerWillBeSentWith": { value1: number | string }
  "DiscussionDraft.supporter": NoValues
  "DiscussionDraft.opponent": NoValues
  "DiscussionDraft.focusOnSecurityAndRisk": NoValues
  "DiscussionDraft.focusOnPerformanceAndCost": NoValues
  "DiscussionDraft.critic": NoValues
  "DiscussionDraft.memberSNameUsedToMentionThem": { value1: unknown }
  "DiscussionDraft.memberSPositionOrPerspective": { value1: unknown }
  "DiscussionDraft.optionalEG": { value1: unknown }
  "DiscussionDraft.chair": { value1: unknown }
  "DiscussionDraft.theChairSummarizesWhenTheDiscussionEnds": NoValues
  "DiscussionDraft.removeMember": { value1: unknown }
  "DiscussionDraft.author": { value1: unknown }
  "DiscussionDraft.theAuthorWritesTheDraft": NoValues
  "DiscussionDraft.upToRevisions": { value1: unknown }
  "DiscussionDraft.revisions": { value1: number | string }
  "DiscussionDraft.startReview": NoValues
  "DiscussionDraft.whatShouldBeDrafted": NoValues
  "DiscussionDraft.startResearch": NoValues
  "DiscussionDraft.whatShouldBeResearched": NoValues
  "DiscussionDraft.memberCount": { count: unknown; max: unknown }
  "DiscussionDraft.roleChair": NoValues
  "DiscussionDraft.roleAuthor": NoValues
  "DiscussionDraft.roleReviewer": NoValues
  "DiscussionDraft.roleResearcher": NoValues
  "DiscussionDraft.makeChair": NoValues
  "DiscussionDraft.makeAuthor": NoValues
  "DiscussionDraft.readOnlyShort": NoValues
  "DiscussionDraft.editMember": { name: unknown }
  "DiscussionDraft.remove": NoValues
  "DiscussionDraft.presetStart": NoValues
  "DiscussionDraft.presetMore": NoValues
  "DiscussionDraft.upToRounds": { rounds: number | string }
  "DiscussionDraft.upToRevisionCount": { rounds: number | string }
  "DiscussionDraft.roundsEarlyEnd": NoValues
  "DiscussionDraft.revisionsEarlyEnd": NoValues
  "DiscussionDraft.anonymousOn": NoValues
  "DiscussionDraft.anonymousOff": NoValues
  "DiscussionDraft.requirementsPill": { state: unknown }
  "DiscussionDraft.requirementsDefault": NoValues
  "DiscussionDraft.requirementsCustom": NoValues
  "DiscussionDraft.requirementsNone": NoValues
  "DiscussionDraft.startFreeChat": NoValues
  "DiscussionDraft.whatToSayFirst": NoValues
  "DiscussionDraft.anonymousShort": NoValues
  "DiscussionDraft.imagesStayBehind": { count: number | string }
  "DiscussionDraft.membersReadOnly": NoValues
  "DiscussionDraft.permissionRequiresProtectedAttachments": NoValues
  "DiscussionDraft.memberPermissionBlocked": { name: unknown }
  "DiscussionDraft.membersReadOnlyHint": NoValues
  "DiscussionDraft.newGroupChat": NoValues
  "DiscussionDraft.reuseMembersProjectsAndSettingsFromEachMember": { value1: unknown }
  "DiscussionDraft.topic": NoValues
  "DiscussionDraft.topicTooLong": { max: unknown }
  "DiscussionDraft.topicTooLongWithAttachments": { max: unknown }
  "DiscussionDraft.attachTopic": NoValues
  "DiscussionDraft.topicAttachmentName": NoValues
  "DiscussionDraft.whatShouldBeDiscussedDescribeTheQuestionAnd": NoValues
  "DiscussionDraft.members": NoValues
  "DiscussionDraft.nameForMentions": NoValues
  "DiscussionDraft.positionOrPerspective": NoValues
  "DiscussionDraft.addMember": NoValues
  "DiscussionDraft.profileUnavailable": NoValues
  "DiscussionDraft.profileUnavailableNote": { name: unknown }
  "DiscussionDraft.nameFromAgent": NoValues
  "DiscussionDraft.twoMembersAreNamedRenameOneSoThey": { clash: unknown }
  "DiscussionDraft.upToSummarizeEarlyWhenPositionsRemainUnchanged": { value1: unknown }
  "DiscussionDraft.maximumRounds": NoValues
  "DiscussionDraft.rounds": { rounds: number | string }
  "DiscussionDraft.rounds_823": { value1: number | string }
  "DiscussionDraft.anonymousPeerReview": { value1: unknown }
  "DiscussionDraft.useMemberABWithoutRevealingAgentOr": NoValues
  "DiscussionDraft.starting": NoValues
  "DiscussionDraft.startDiscussion": NoValues
  "DiscussionDraft.presetLabel": NoValues
  "DiscussionDraft.presetApplied": { name: unknown }
  "DiscussionDraft.managePresets": NoValues
  "discussionFormats.auto": NoValues
  "discussionFormats.autoWith": { format: unknown }
  "discussionFormats.autoDescription": NoValues
  "discussionFormats.reasonDraft": NoValues
  "discussionFormats.reasonResearch": NoValues
  "discussionFormats.reasonDiscuss": NoValues
  "discussionFormats.recommended": { format: unknown; reason: unknown }
  "discussionFormats.checking": NoValues
  "discussionFormats.judgedBy": { model: unknown }
  "discussionFormats.label": NoValues
  "discussionFormats.roundtable": NoValues
  "discussionFormats.roundtableDescription": NoValues
  "discussionFormats.review": NoValues
  "discussionFormats.reviewDescription": NoValues
  "discussionFormats.research": NoValues
  "discussionFormats.researchDescription": NoValues
  "discussionFormats.free": NoValues
  "discussionFormats.freeDescription": NoValues
  "discussionFormats.roundtableAbout": NoValues
  "discussionFormats.reviewAbout": NoValues
  "discussionFormats.researchAbout": NoValues
  "discussionFormats.freeAbout": NoValues
  "discussionFormats.autoPending": NoValues
  "discussionRequirements.debate": NoValues
  "discussionRequirements.debateDescription": NoValues
  "discussionRequirements.relay": NoValues
  "discussionRequirements.relayDescription": NoValues
  "discussionRequirements.conciseDiscussion": NoValues
  "discussionRequirements.beSpecificExplainReasoningAndAimForUnder": NoValues
  "discussionRequirements.compareApproaches": NoValues
  "discussionRequirements.compareBenefitsCostsRisksAndApplicability": NoValues
  "discussionRequirements.inDepthAnalysis": NoValues
  "discussionRequirements.developArgumentsFullyWithEvidenceCounterexamplesAndUncertainty": NoValues
  "discussions.reviewDone": NoValues
  "discussions.reviewFinishing": NoValues
  "discussions.reviewDrafting": NoValues
  "discussions.reviewReviewing": { version: unknown }
  "discussions.reviewRevising": { version: unknown }
  "discussions.researchDone": NoValues
  "discussions.researchSplitting": NoValues
  "discussions.researchResearching": NoValues
  "discussions.researchReporting": NoValues
  "discussions.freeAnswering": NoValues
  "discussions.freeSumming": NoValues
  "discussions.freeIdle": NoValues
  "discussions.discussing": NoValues
  "discussions.pauseAfterThisRound": NoValues
  "discussions.summarized": NoValues
  "discussions.speaking": NoValues
  "discussions.round": { value1: unknown; value2: unknown }
  "discussions.everyone": NoValues
  "DiscussionView.reviseAgain": NoValues
  "DiscussionView.reviseAgainHint": NoValues
  "DiscussionView.finishWithWhatIsThere": NoValues
  "DiscussionView.finishWithWhatIsThereHint": NoValues
  "DiscussionView.stageDraft": { version: unknown }
  "DiscussionView.stageReview": { version: unknown }
  "DiscussionView.stageRevise": { version: unknown }
  "DiscussionView.stageFinal": { version: unknown }
  "DiscussionView.stageFinalTodo": NoValues
  "DiscussionView.aReviewKeepsItsMembers": NoValues
  "DiscussionView.verdictPass": NoValues
  "DiscussionView.verdictChange": NoValues
  "DiscussionView.allReviewersPassed": { count: unknown }
  "DiscussionView.notPassed": NoValues
  "DiscussionView.revisedTimes": { count: number | string }
  "DiscussionView.discussThisDraft": NoValues
  "DiscussionView.discussThisDraftTopic": { text: unknown }
  "DiscussionView.createTaskFromDraft": NoValues
  "DiscussionView.reviewProgress": NoValues
  "DiscussionView.passedCount": { passed: unknown; total: unknown }
  "DiscussionView.changeCount": { count: unknown; total: unknown }
  "DiscussionView.passedSoFar": { passed: unknown; total: unknown }
  "DiscussionView.reviewedAlone": NoValues
  "DiscussionView.allPassedFinal": { version: unknown }
  "DiscussionView.finalWithoutPass": { version: unknown }
  "DiscussionView.author": NoValues
  "DiscussionView.reviewer": NoValues
  "DiscussionView.reviewComposerRunning": NoValues
  "DiscussionView.reviewComposerStopped": NoValues
  "DiscussionView.namesWaitForTheReview": NoValues
  "DiscussionView.freeStopHint": NoValues
  "DiscussionView.skipped": { name: unknown }
  "DiscussionView.freeComposer": NoValues
  "DiscussionView.reportNow": NoValues
  "DiscussionView.reportNowHint": NoValues
  "DiscussionView.researchSplit": NoValues
  "DiscussionView.researchResearch": NoValues
  "DiscussionView.researchReport": NoValues
  "DiscussionView.researchProgress": NoValues
  "DiscussionView.researchReportTitle": NoValues
  "DiscussionView.discussThisReport": NoValues
  "DiscussionView.discussThisReportTopic": { text: unknown }
  "DiscussionView.researcher": NoValues
  "DiscussionView.researchComposerRunning": NoValues
  "DiscussionView.researchComposerStopped": NoValues
  "DiscussionView.draftFromThis": NoValues
  "DiscussionView.draftFromThisTopic": { text: unknown }
  "DiscussionView.awaitingBelow": NoValues
  "DiscussionView.pause": NoValues
  "DiscussionView.pauseAfterThisRoundFinishes": NoValues
  "DiscussionView.continue": NoValues
  "DiscussionView.resumeTheDiscussionFromWhereItStopped": NoValues
  "DiscussionView.anotherRound": NoValues
  "DiscussionView.reviewEachOtherSViewsAgainThenSummarize": NoValues
  "DiscussionView.summarizeNow": NoValues
  "DiscussionView.askTheChairToSummarizeAfterThisRound": NoValues
  "DiscussionView.stop": NoValues
  "DiscussionView.interruptCurrentSpeakersAndPause": NoValues
  "DiscussionView.continueDiscussion": NoValues
  "DiscussionView.addThoughtsOrQuestionsToTheCurrentTopic": NoValues
  "DiscussionView.newTopic": NoValues
  "DiscussionView.startANewTopicWithIndependentAnswersDiscussion": NoValues
  "DiscussionView.independentAnswer": NoValues
  "DiscussionView.response": NoValues
  "DiscussionView.answerToYou": NoValues
  "DiscussionView.summary": NoValues
  "DiscussionView.conclusionsFromGroupChat": { value1: unknown }
  "DiscussionView.discussionTopic": NoValues
  "DiscussionView.sAnswerToYouInGroupChat": { name: unknown; value1: unknown }
  "DiscussionView.yourQuestion": NoValues
  "DiscussionView.sAnswer": { name: unknown }
  "DiscussionView.atLeast2MembersMustRemain": NoValues
  "DiscussionView.theChairMustStayToWriteTheSummary": NoValues
  "DiscussionView.theyAreStillSpeakingWaitUntilTheyFinish": NoValues
  "DiscussionView.removeFromTheDiscussionTheirPostsWillBe": { value1: unknown }
  "DiscussionView.clickToViewToolCallsAndApprovalRequests": { value1: unknown }
  "DiscussionView.position": { value1: unknown }
  "DiscussionView.chair": NoValues
  "DiscussionView.askOnlyThem": NoValues
  "DiscussionView.remove": { value1: unknown }
  "DiscussionView.removeFromDiscussion": NoValues
  "DiscussionView.removedMember": NoValues
  "DiscussionView.left": NoValues
  "DiscussionView.couldNotPostThisTime": { value1: unknown }
  "DiscussionView.unknownReason": NoValues
  "DiscussionView.respond": NoValues
  "DiscussionView.thinking": { value1: unknown; value2: unknown; value3: unknown }
  "DiscussionView.me": NoValues
  "DiscussionView.discussionSummary": NoValues
  "DiscussionView.membersRounds": { value1: number | string; value2: number | string }
  "DiscussionView.createTaskFromConclusions": NoValues
  "DiscussionView.createTaskFromAnswer": NoValues
  "DiscussionView.copyPost": NoValues
  "DiscussionView.independentAnswersHiddenFromEachOther": NoValues
  "DiscussionView.mutualResponses": NoValues
  "DiscussionView.opening": NoValues
  "DiscussionView.round": { shown: unknown }
  "DiscussionView.round_897": { shown: unknown; value2: unknown; value3: unknown }
  "DiscussionView.viewSequentially": NoValues
  "DiscussionView.compareSideBySide": NoValues
  "DiscussionView.discussionEnded": { value1: unknown }
  "DiscussionView.summary_901": { value1: unknown }
  "DiscussionView.groupChat": { value1: unknown }
  "DiscussionView.groupChatTitle": NoValues
  "DiscussionView.anonymousPeerReview": NoValues
  "DiscussionView.newGroupWithSameMembers": NoValues
  "DiscussionView.startAnotherGroupChatWithTheseMembersProjects": NoValues
  "DiscussionView.waitUntilThisRoundEndsToChangeProjects": NoValues
  "DiscussionView.theFirstProjectIsFixedOtherProjectsCan": NoValues
  "DiscussionView.loadingPosts": { value1: unknown }
  "DiscussionView.groupChat_910": NoValues
  "DiscussionView.posts": NoValues
  "DiscussionView.writeANewTopicIndependentAnswersUpTo": { value1: unknown }
  "DiscussionView.addThoughtsOrQuestionsForAnotherRoundMember": NoValues
  "DiscussionView.addANoteForEveryoneToSeeNext": NoValues
  "DiscussionView.sentMessages": NoValues
  "DiscussionView.membersAreStillSpeakingPauseOrWaitUntil": NoValues
  "DiscussionView.membersAreStillSpeakingPauseOrWaitUntil_917": NoValues
  "DiscussionView.isStillSpeakingWaitBeforeAskingAgain": { value1: unknown }
  "DiscussionView.saveAsConfig": NoValues
  "DiscussionView.saveAsConfigHint": NoValues
  "discussionFlow.label": NoValues
  "discussionFlow.raise": NoValues
  "discussionFlow.firstRound": NoValues
  "discussionFlow.respond": { count: number | string }
  "discussionFlow.chairSums": NoValues
  "discussionFlow.draft": NoValues
  "discussionFlow.review": NoValues
  "discussionFlow.revise": { count: number | string }
  "discussionFlow.final": NoValues
  "discussionFlow.split": NoValues
  "discussionFlow.lookInto": NoValues
  "discussionFlow.report": NoValues
  "discussionFlow.post": NoValues
  "discussionFlow.inTurn": NoValues
  "discussionFlow.mention": NoValues
  "AgentRequests.membersLabel": NoValues
  "AgentRequests.delegationsLabel": NoValues
  "AgentRequests.waits": { name: unknown }
  "AgentRequests.openConversation": NoValues
  "AgentCallResume.resume": NoValues
  "AgentCallResume.title": { name: unknown }
  "AgentCallResume.hint": NoValues
  "AgentCallResume.turnsSince": { count: number | string }
  "AgentCallResume.redone": NoValues
  "AgentCallResume.note": NoValues
  "AgentCallResume.notePlaceholder": NoValues
  "AgentCallResume.again": NoValues
  "AgentCallResume.attempt": { count: unknown }
  "AgentCallResume.blockedOpen": NoValues
  "AgentCallResume.blockedCompleted": NoValues
  "AgentCallResume.blockedNotStarted": NoValues
  "AgentCallResume.blockedLimit": NoValues
  "AgentCallResume.blockedReadOnly": NoValues
  "AgentCallResume.blockedParentGone": NoValues
  "AgentCallResume.blockedQuota": NoValues
  "AgentCallResume.blockedGone": NoValues
  "DraftModeSwitch.label": NoValues
  "DraftModeSwitch.single": NoValues
  "DraftModeSwitch.group": NoValues
  "DraftModeSwitch.groupHint": NoValues
  "DraftModeSwitch.issueBlocks": NoValues
  "DraftModeSwitch.profileBlocks": NoValues
  "DiscussionAttachments.add": NoValues
  "DiscussionAttachments.invalidText": NoValues
  "DiscussionAttachments.limit": { count: unknown }
  "DiscussionAttachments.remove": { name: unknown }
  "DiscussionAttachments.unsupported": { name: unknown }
  "DiscussionAttachments.uploading": NoValues
  "DiscussionMemberForm.addAMember": NoValues
  "DiscussionMemberForm.theySeeAllEarlierPostsAndJoinFrom": NoValues
  "DiscussionMemberForm.optionalEGCritic": NoValues
  "DiscussionMemberForm.aMemberNamedAlreadyExistsChooseAnotherName": { value1: unknown }
  "DiscussionMemberForm.join": NoValues
  "DiscussionMemberForm.member": NoValues
  "DiscussionMemberForm.upToMembers": { MAX_DISCUSSION_MEMBERS: number | string }
  "DiscussionMemberForm.addAMemberToSpeakFromTheNext": NoValues
  "DiscussionMentions.askEveryMemberToAnswerNow": NoValues
  "DiscussionMentions.stillSpeaking": NoValues
  "DiscussionMentions.askOnlyThem": { value1: unknown }
  "DiscussionMentions.mentionMember": NoValues
  "DiscussionMentions.navigateSelectClose": { value1: unknown; value2: unknown; value3: unknown }
  "DiscussionRequirements.discussionRequirementsOptional": NoValues
  "DiscussionRequirements.usePreset": NoValues
  "DiscussionRequirements.custom": NoValues
  "DiscussionRequirements.choosingAPresetReplacesTheContentBelowYou": NoValues
  "DiscussionRequirements.sharedRequirementsForLengthStyleReasoningOrOutput": NoValues
  "DiscussionRequirements.appliesToEveryMemberEveryRoundAndThe": NoValues
  "DraftBranchPicker.branchTheNewWorktreeFromHere": NoValues
  "DraftBranchPicker.workOnThisBranchChoosingAnotherSwitchesThe": NoValues
  "DraftBranchPicker.from": NoValues
  "DraftBranchPicker.chooseStartingBranch": NoValues
  "DraftBranchPicker.chooseBranch": NoValues
  "DraftBranchPicker.startingBranchForSNewWorktree": { value1: unknown }
  "DraftBranchPicker.branchToWorkOnIn": { value1: unknown }
  "DraftBranchPicker.searchBranchesEnterToSelectTheFirst": NoValues
  "DraftBranchPicker.current": NoValues
  "DraftBranchPicker.hasUncommittedChangesAndCannotSwitchCommitOr": { project: unknown; value2: unknown }
  "DraftBranchPicker.conversationsAlsoUseThisDirectory": { value1: unknown }
  "DraftBranchPicker.sendingSwitchesFromTo": { project: unknown; value2: unknown; value3: unknown; shared: unknown }
  "DraftBranchPicker.sendingSwitchesFromCurrentCommitTo": { project: unknown; value3: unknown; shared: unknown }
  "EnvironmentNotice.view": NoValues
  "FileEditor.fileDoesNotExistItMayHaveBeen": NoValues
  "FileEditor.thisIsADirectoryAndCannotBeOpened": NoValues
  "FileEditor.thisFileIsNotUtf8TextAnd": NoValues
  "FileEditor.thisFileExceeds2MibAndCannotBe": NoValues
  "FileEditor.cannotReadFileCheckAccessPermissions": NoValues
  "FileEditor.readingFile": NoValues
  "FileEditor.fileLocation": NoValues
  "FileEditor.resizeFileTree": NoValues
  "FileEditor.hasUnsavedChangesCloseAndDiscardThem": { value1: unknown }
  "FileEditor.clickAFileInTheChatToPreview": NoValues
  "FileEditor.collapseFileTree": NoValues
  "FileEditor.openFileTree": NoValues
  "FileEditor.openFiles": NoValues
  "FileEditor.unsaved": { value1: unknown }
  "FileEditor.closeFile": { value1: unknown; unsaved: string }
  "FileEditor.searchFileContents": NoValues
  "FileEditor.moreActions": NoValues
  "FileEditor.fileActions": NoValues
  "FileEditor.save": NoValues
  "FileEditor.disableWordWrap": NoValues
  "FileEditor.wordWrap": NoValues
  "FileEditor.viewMode": { value1: unknown }
  "FileEditor.source": NoValues
  "FileEditor.selectAFileOnTheLeft": NoValues
  "FileEditor.openTheFileTreeToSelectAFile": NoValues
  "FileImage.imagePreview": NoValues
  "FileImage.cannotPreviewImageItMayHaveBeenMoved": NoValues
  "FileImage.viewFullImage": { name: unknown }
  "FileImage.clickToViewFullImage": NoValues
  "FileImage.loadingImage": NoValues
  "FileMarkdown.image": NoValues
  "FileMarkdown.frontmatter": NoValues
  "FileMenu.openInSidebar": NoValues
  "FileMenu.copyAbsolutePath": NoValues
  "FileMenu.copyProjectRelativePath": NoValues
  "FileMenu.showIn": { FILE_MANAGER: unknown }
  "FileMenu.openWithSystemDefaultApp": NoValues
  "FileSource.fold": NoValues
  "FileSource.expand": NoValues
  "FileSource.foldedCode": NoValues
  "FileSource.saveFailedFileChangedOnDisk": NoValues
  "FileSource.fileChangedOnDiskAndYouHaveUnsaved": NoValues
  "FileSource.reload": NoValues
  "FileSource.discardUnsavedChangesAndReloadTheFileFrom": NoValues
  "FileSource.overwrite": NoValues
  "FileSource.keepMyChanges": NoValues
  "FileSource.markdownPreview": NoValues
  "FileSource.renderingMarkdown": NoValues
  "FileSource.fileContent": NoValues
  "FileSource.copyAllContent": NoValues
  "FileTree.filterOrTypeToSearchTheEntireProject": NoValues
  "FileTree.filterFiles": NoValues
  "FileTree.projectFiles": NoValues
  "FileTree.cannotRead": NoValues
  "FileTree.noMatchingFiles": NoValues
  "FileTree.noMatchesInExpandedFoldersStartWithTo": NoValues
  "GitInspector.loadingProject": NoValues
  "GitInspector.gitProject": NoValues
  "GitInspector.additionalProjects": NoValues
  "GitInspector.restoreGitPanel": NoValues
  "GitInspector.maximizeGitPanel": NoValues
  "GitInspector.notConnectedToCore": NoValues
  "GitInspector.mergeConflictsFoundResolveTheFilesListedBelow": NoValues
  "GitInspector.gitOperationCompleted": NoValues
  "GitInspector.committed": { value1: unknown; pushed: string }
  "GitInspector.viewHistory": NoValues
  "GitInspector.switchToThisBranch": NoValues
  "GitInspector.newBranchFromHere": NoValues
  "GitInspector.compareWithCurrentBranch": NoValues
  "GitInspector.mergeIntoCurrentBranch": NoValues
  "GitInspector.deleteRemoteBranch": NoValues
  "GitInspector.deleteLocalBranch": NoValues
  "GitInspector.copySha": NoValues
  "GitInspector.copyCommitMessage": NoValues
  "GitInspector.newBranchFromThisCommit": NoValues
  "GitInspector.newTag": NoValues
  "GitInspector.checkOutThisCommit": NoValues
  "GitInspector.loadingGit": NoValues
  "GitInspector.thisProjectIsNotInAGitRepository": NoValues
  "GitInspector.noCommitsYet": NoValues
  "GitInspector.noUpstream": NoValues
  "GitInspector.mergeIsUnfinished": NoValues
  "GitInspector.anotherGitOperationIsUnfinishedResolveItIn": NoValues
  "GitInspector.openTerminal": NoValues
  "GitInspector.finishMerge": NoValues
  "GitInspector.abortMerge": NoValues
  "GitInspector.branches": NoValues
  "GitInspector.branches_1024": NoValues
  "GitInspector.allBranches": NoValues
  "GitInspector.addFavorite": NoValues
  "GitInspector.removeFavorite": NoValues
  "GitInspector.addFavoriteFor": { name: unknown }
  "GitInspector.removeFavoriteFor": { name: unknown }
  "GitInspector.favoritesOnly": NoValues
  "GitInspector.currentBranch": NoValues
  "GitInspector.searchCommits": NoValues
  "GitInspector.subjectAuthorOrSha": NoValues
  "GitInspector.backToHistory": NoValues
  "GitInspector.branches_1030": NoValues
  "GitInspector.commit": NoValues
  "GitInspector.selectACommitToViewItsMessageFiles": NoValues
  "GitInspector.markResolved": NoValues
  "GitInspector.task": NoValues
  "GitInspector.checkedOut": NoValues
  "GitInspector.actionsFor": { value1: unknown }
  "GitInspector.headCurrentBranch": NoValues
  "GitInspector.local": NoValues
  "GitInspector.remote": NoValues
  "GitInspector.noMatchingBranches": NoValues
  "GitInspector.branchActions": NoValues
  "GitInspector.noMatchingCommits": NoValues
  "GitInspector.loadingHistory": NoValues
  "GitInspector.loadMore": NoValues
  "GitInspector.commitActions": NoValues
  "GitInspector.findingContainingBranches": NoValues
  "GitInspector.notOnAnyBranch": NoValues
  "GitInspector.onBranches": { value1: number | string }
  "GitInspector.loadingCommit": NoValues
  "GitInspector.copyFullSha": NoValues
  "GitInspector.compareParentCommit": { value1: unknown }
  "GitInspector.compareParentCommit_1053": NoValues
  "GitInspector.parent1": NoValues
  "GitInspector.parent": { value1: unknown; value2: unknown }
  "GitInspector.noFileChanges": NoValues
  "GitInspector.compareEndpointsDirectly": { value1: unknown }
  "GitInspector.comparing": NoValues
  "GitInspector.currentBranchHasUniqueCommitsSelectedHasUnique": { value1: number | string; kind: string; value3: number | string }
  "GitInspector.bothEndpoints": { range: unknown }
  "GitInspector.commonAncestorToSelected": { kind: string; range: unknown }
  "GitInspector.selected": { kind: string }
  "GitInspector.onlyTheFirst100CommitsAreShownOpen": NoValues
  "GitInspector.newTag_1064": NoValues
  "GitInspector.checkOutCommit": NoValues
  "GitInspector.renameLocalBranch": NoValues
  "GitInspector.deleteBranch": NoValues
  "GitInspector.abortMerge_1068": NoValues
  "GitInspector.detachedHead": NoValues
  "GitInspector.tagName": NoValues
  "GitInspector.branchName": NoValues
  "GitInspector.startingPoint": { value1: unknown }
  "GitInspector.headCurrentCommit": NoValues
  "GitInspector.switchAfterCreating": { value1: unknown }
  "GitInspector.createALightweightTagAtTheTagStays": { value1: unknown; value2: unknown }
  "GitInspector.checkOutWithDetachedHeadCreateABranch": { value1: unknown; value2: unknown }
  "GitInspector.commitTitleBlankLineThenDetailsLeaveEmpty": NoValues
  "GitInspector.commitTitleBlankLineThenDetails": NoValues
  "GitInspector.commitAllChangesInThisRepositoryLocalCommits": NoValues
  "GitInspector.repository": { value1: unknown; value2: unknown; value3: unknown }
  "GitInspector.deleteRemote": { value1: unknown; value2: unknown }
  "GitInspector.safelyDeleteLocalGitRefusesIfItIs": { value1: unknown }
  "GitInspector.typeTheFullRemoteBranchNameToConfirm": { value1: unknown }
  "GitInspector.mergeIntoDivergedBranchesCreateAMergeCommit": { value1: unknown; value2: unknown }
  "GitInspector.abortTheCurrentMergeAndDiscardItsConflict": NoValues
  "GitInspector.processing": NoValues
  "GitInspector.updateFromRemote": NoValues
  "GitInspector.updateBranch": { branch: unknown }
  "GitInspector.updateDiverged": { branch: unknown; upstream: unknown; ahead: unknown; behind: unknown }
  "GitInspector.updateMerge": NoValues
  "GitInspector.updateMergeDescription": NoValues
  "GitInspector.updateRebase": NoValues
  "GitInspector.updateRebaseDescription": NoValues
  "GitInspector.updateStashNote": NoValues
  "GitInspector.upToDate": { branch: unknown }
  "GitInspector.updated": { branch: unknown; count: unknown }
  "GitInspector.stashKept": { branch: unknown }
  "GitInspector.rebaseConflicts": NoValues
  "GitInspector.rebaseIsUnfinished": NoValues
  "GitInspector.continueRebase": NoValues
  "GitInspector.abortRebase": NoValues
  "GitInspector.abortRebaseTitle": NoValues
  "GitInspector.abortRebaseExplained": NoValues
  "GitInspector.aheadBehind": { behind: unknown; ahead: unknown }
  "GitInspector.trackedBranch": NoValues
  "GitInspector.noTrackedBranch": NoValues
  "GitInspector.untrack": NoValues
  "gitRequirement.gitNotFound": NoValues
  "gitRequirement.gitNotFoundWritesInPlace": NoValues
  "GitRefLabel.localBranch": NoValues
  "GitRefLabel.remoteBranch": NoValues
  "GitRefLabel.tag": NoValues
  "GitRefLabel.currentCheckoutDetached": NoValues
  "GitRefLabel.branchesAndTagsContainingThisCommit": NoValues
  "HelperPanel.askASmallModelAboutSelectedContentOr": NoValues
  "HelperPanel.withContext": NoValues
  "HelperPanel.withContextHint": NoValues
  "HelperPanel.startingHelper": NoValues
  "HelperPanel.clearHelperHistoryAndStartANewConversation": NoValues
  "HelperPanel.helper": NoValues
  "HelperPanel.newConversation": NoValues
  "HelperTurnCost.cost": { value1: unknown }
  "HelperTurnCost.tokensCostUnavailable": { value1: number | string }
  "HelperTurnCost.usageUnavailable": NoValues
  "HelperTurnCost.savedAbout": { value1: unknown }
  "ImageStrip.view": { label: unknown }
  "ImageStrip.image": { value1: unknown }
  "ImageStrip.remove": { label: unknown }
  "ImageStrip.addImages": NoValues
  "ImageStrip.youCanAlsoPasteOrDragThemHere": NoValues
  "ImageViewer.nameThisImageOptional": NoValues
  "ImageViewer.imageName": NoValues
  "ImageViewer.previousImage": NoValues
  "ImageViewer.cannotOpenImageFileDoesNotExistOr": NoValues
  "ImageViewer.loading": NoValues
  "ImageViewer.nextImage": NoValues
  "ImageViewer.zoomAndRotate": NoValues
  "ImageViewer.zoomOut": NoValues
  "ImageViewer.zoomOut_1114": NoValues
  "ImageViewer.fitToWindow": NoValues
  "ImageViewer.fitToWindow0": NoValues
  "ImageViewer.zoomIn": NoValues
  "ImageViewer.rotateLeft": NoValues
  "ImageViewer.rotateLeftShiftR": NoValues
  "ImageViewer.rotateRight": NoValues
  "ImageViewer.rotateRightR": NoValues
  "InboxEntry.inbox": { value1: unknown }
  "InboxEntry.syncFailed": NoValues
  "InboxEntry.pending": { waiting: unknown }
  "InboxEntry.pendingFresh": { waiting: unknown }
  "InboxEntry.inbox_1125": NoValues
  "Inspector.added": NoValues
  "Inspector.modified": NoValues
  "Inspector.newFileNotYetTrackedByGit": NoValues
  "Inspector.changes": NoValues
  "Inspector.rawData": NoValues
  "Inspector.files": { value1: number | string }
  "Inspector.showAsTree": NoValues
  "Inspector.showAsList": NoValues
  "Inspector.newFile": NoValues
  "Inspector.binary": NoValues
  "Inspector.diffLayout": NoValues
  "Inspector.diffLayoutAuto": NoValues
  "Inspector.diffLayoutAutoHint": NoValues
  "Inspector.diffLayoutUnified": NoValues
  "Inspector.diffLayoutSplit": NoValues
  "Inspector.backToFileList": NoValues
  "Inspector.fileNavigation": NoValues
  "Inspector.previousFile": NoValues
  "Inspector.nextFile": NoValues
  "Inspector.loadingDiff": NoValues
  "Inspector.thisFileIsNoLongerChangedItMay": NoValues
  "Inspector.failedToReadDiff": NoValues
  "Inspector.viewThisTurnSEdits": NoValues
  "Inspector.diffTruncatedToTheFirst256kb": NoValues
  "KnowledgeBaseSettings.chooseObsidianVault": NoValues
  "KnowledgeBaseSettings.chooseMarkdownFolder": NoValues
  "KnowledgeBaseSettings.agentCanReadMaterialsAndSaveSummariesAnd": NoValues
  "KnowledgeBaseSettings.knowledgeBaseType": NoValues
  "KnowledgeBaseSettings.useStandardMarkdownAndRelativeLinksFollowingExisting": NoValues
  "KnowledgeBaseSettings.useObsidianMarkdownWithWikilinksAndProperties": NoValues
  "KnowledgeBaseSettings.markdownFolder": NoValues
  "KnowledgeBaseSettings.disable": NoValues
  "KnowledgeBaseSettings.thisFolderHasNoObsidianDirectoryObsidianMay": NoValues
  "KnowledgeBaseSettings.installTheRecommendedObsidianSkillInSettingsSkills": NoValues
  "KnowledgeBaseSettings.vaultContainsAgentLoadsTheseSkillsTooUsing": { value1: unknown }
  "KnowledgeBaseSettings.allowWriting": NoValues
  "KnowledgeBaseSettings.whenOffAgentCanOnlyReadTheKnowledge": NoValues
  "KnowledgeBaseSettings.noKnowledgeBaseSelected": NoValues
  "KnowledgeBaseSettings.obsidianVaults": NoValues
  "KnowledgeBaseSettings.open": NoValues
  "KnowledgeBaseSettings.use": NoValues
  "KnowledgeBaseSettings.chooseMarkdownFolder_1194": NoValues
  "KnowledgeBaseSettings.chooseAnotherFolder": NoValues
  "PluginOriginPill.fromPlugin": { name: unknown }
  "ModelBreakdown.tasksReviewsAcceptedRevisionsRedone": { value1: unknown; value2: unknown; value3: unknown; value4: unknown }
  "ModelBreakdown.conversationsFailed": { value1: unknown; value2: unknown }
  "ModelBreakdown.quotaLimited": { limited: unknown }
  "ModelBreakdown.interrupted": { value1: unknown }
  "ModelBreakdown.medianTurnDuration": { value1: unknown }
  "ModelBreakdown.byAgentAndModel": NoValues
  "ModelBreakdown.noRunsConversationsOrQuickRequestsInThis": NoValues
  "ModelBreakdown.taskRunsEndedInThisPeriod": NoValues
  "ModelBreakdown.shareOfReviewedRunsAcceptedDirectlyOmittedWhen": NoValues
  "ModelBreakdown.turns": NoValues
  "ModelBreakdown.completedConversationTurns": NoValues
  "ModelBreakdown.tokensReadAndWrittenByTaskRunsConversation": NoValues
  "ModelBreakdown.unknownModel": NoValues
  "NewTaskDialog.createdManually": NoValues
  "NewTaskDialog.restoreWindow": NoValues
  "NewTaskDialog.expandWindow": NoValues
  "NewTaskDialog.taskTitle": NoValues
  "NewTaskDialog.taskDetails": NoValues
  "NewTaskDialog.addDetailsMarkdownSupported": NoValues
  "NewTaskDialog.assignee": NoValues
  "NewTaskDialog.developmentSquad": NoValues
  "NewTaskDialog.moreOptions": NoValues
  "NewTaskDialog.moreTaskOptions": NoValues
  "NewTaskDialog.dependencies": NoValues
  "NewTaskDialog.dependencies_1266": { value1: number | string }
  "NewTaskDialog.addImagesOrPasteOrDragThemHere": NoValues
  "NewTaskDialog.createMore": { value1: unknown; value2: unknown }
  "NewTaskDialog.created": { lastCreated: unknown }
  "NewTaskDialog.createTask": { value1: unknown }
  "OpenWithButton.openWith": { value1: unknown }
  "OpenWithButton.openWithDefaultApp": NoValues
  "OpenWithButton.openWithAnotherApp": NoValues
  "OverviewEntry.overview": { value1: unknown }
  "OverviewEntry.itemsNeedYourResponse": { count: number | string }
  "OverviewEntry.overview_1276": NoValues
  "OverviewView.routines": NoValues
  "OverviewView.schedules": NoValues
  "OverviewView.respond": { value1: unknown }
  "OverviewView.deny": { value1: unknown }
  "OverviewView.allowOnce": { value1: unknown }
  "OverviewView.allowThisTimeOnlyWithoutSavingARule": NoValues
  "OverviewView.reschedule": NoValues
  "OverviewView.reschedule_1284": { value1: unknown }
  "OverviewView.changeScheduledTime": NoValues
  "OverviewView.findMember": { value1: unknown }
  "OverviewView.more": { value1: unknown }
  "OverviewView.viewFailed": { value1: unknown; value2: unknown }
  "OverviewView.goToSchedules": NoValues
  "OverviewView.markAsRead": NoValues
  "OverviewView.markAsRead_1291": { value1: unknown }
  "OverviewView.open": { value1: unknown }
  "OverviewView.runNow": NoValues
  "OverviewView.runNow_1294": { value1: unknown }
  "OverviewView.markIncomplete": NoValues
  "OverviewView.assignToAgent": NoValues
  "OverviewView.assignToAgent_1297": { value1: unknown }
  "OverviewView.openConversationAndPutThisInTheComposer": NoValues
  "OverviewView.pleaseHandleThisToDoAndMarkIt": NoValues
  "OverviewView.items": { value1: number | string }
  "OverviewView.allDone": NoValues
  "OverviewView.inactiveForDays": { value1: number | string }
  "OverviewView.more_1303": { more: unknown }
  "OverviewView.remainingConversations": { value1: number | string }
  "OverviewView.now": NoValues
  "OverviewView.statistics": NoValues
  "OverviewView.waitingOnMe": NoValues
  "OverviewView.running": NoValues
  "OverviewView.upNext": NoValues
  "OverviewView.unread": NoValues
  "OverviewView.nothingWaitingOnYou": NoValues
  "OverviewView.itemsForYou": { value1: number | string }
  "OverviewView.itemsAgentCanContinue": { value1: number | string }
  "OverviewView.noToDos": NoValues
  "OverviewView.starting": NoValues
  "OverviewView.nothingRunning": NoValues
  "OverviewView.next": { value1: unknown }
  "OverviewView.waitingForConditions": { value1: unknown }
  "OverviewView.nothingScheduled": NoValues
  "OverviewView.latest": { value1: unknown }
  "OverviewView.allRead": NoValues
  "OverviewView.needsMe": NoValues
  "OverviewView.hideArchivedItems": { count: number | string }
  "OverviewView.includeArchivedItems": { count: number | string }
  "OverviewView.today": NoValues
  "OverviewView.itemsTomorrowOrLater": { value1: number | string }
  "OverviewView.waitingForConditions_1328": NoValues
  "OverviewView.overviewContent": NoValues
  "OverviewView.notConnectedToCoreItemsAreNotUp": { value1: unknown }
  "OverviewView.showingTheLatestReceivedInformation": NoValues
  "OverviewView.workOverviewAppearsAfterConnecting": NoValues
  "OverviewView.loadingPendingItems": NoValues
  "OverviewView.currentCoreProvidesIncompleteTaskChatDetails": NoValues
  "OverviewView.chatSummariesFailedToLoadItemsMayBe": { value1: unknown }
  "OverviewView.workScope": NoValues
  "OverviewView.noWorkInProgress": NoValues
  "OverviewView.todoViewMode": NoValues
  "OverviewView.groupByConversation": NoValues
  "OverviewView.groupByProject": NoValues
  "OverviewView.todoOwnerFilter": NoValues
  "OverviewView.ownerAll": NoValues
  "OverviewView.ownerUser": NoValues
  "OverviewView.ownerAgent": NoValues
  "OverviewView.batchComplete": NoValues
  "OverviewView.selectedCount": { value1: unknown }
  "OverviewView.selectedAcrossConversations": { value1: unknown; value2: number | string }
  "OverviewView.selectAllCurrent": NoValues
  "OverviewView.clearSelection": NoValues
  "OverviewView.markSelectedDone": { value1: unknown }
  "OverviewView.markingSelectedDone": NoValues
  "OverviewView.selectTodoItem": { value1: unknown }
  "OverviewView.deselectTodoItem": { value1: unknown }
  "OverviewView.selectTodoItemFromSource": { value1: unknown; value2: unknown }
  "OverviewView.deselectTodoItemFromSource": { value1: unknown; value2: unknown }
  "OverviewView.completeTodoItemFromSource": { value1: unknown; value2: unknown }
  "OverviewView.markIncompleteFromSource": { value1: unknown; value2: unknown }
  "OverviewView.selectGroupTodos": { value1: unknown }
  "OverviewView.deselectGroupTodos": { value1: unknown }
  "OverviewView.fromConversations": { value1: number | string }
  "OverviewView.openSourceConversation": { value1: unknown }
  "OverviewView.remainingProjects": { value1: number | string }
  "OverviewView.expandRemainingItems": { value1: unknown }
  "OverviewView.collapseItems": NoValues
  "OverviewView.noMatchingToDos": NoValues
  "OverviewView.batchCompletePartialFailure": { value1: unknown; value2: unknown }
  "OverviewView.batchCompleteUnavailable": { value1: number | string }
  "OverviewView.batchCompleteSomeUnavailable": { value1: unknown; value2: unknown }
  "OverviewView.batchCompletePartialFailureAndUnavailable": { value1: unknown; value2: unknown; value3: unknown }
  "PanelSeparator.resize": { panelName: unknown }
  "PanelSeparator.uses": { panelName: unknown; value2: unknown }
  "PlanComments.commentOnThisPlanPassage": NoValues
  "PluginSettings.installNamedPlugin": { name: unknown }
  "PluginSettings.openOnGitHub": NoValues
  "PluginSettings.recommended": NoValues
  "PluginSettings.installed": NoValues
  "PluginSettings.searchRecommended": NoValues
  "PluginSettings.filteredCount": { count: unknown; total: unknown }
  "PluginSettings.noMatchingPlugins": NoValues
  "PluginSettings.installedPlugins": NoValues
  "PluginSettings.installFromElsewhere": NoValues
  "PluginSettings.pluginInstalled": NoValues
  "PluginSettings.installationSource": NoValues
  "PluginSettings.localDirectoryOrZip": NoValues
  "PluginSettings.pluginPath": NoValues
  "PluginSettings.githubRepository": NoValues
  "PluginSettings.notAGitHubProject": NoValues
  "PluginSettings.findingPackages": NoValues
  "PluginSettings.packageFound": { name: unknown; tag: unknown }
  "PluginSettings.choosePackage": NoValues
  "PluginSettings.chooseOnePackage": NoValues
  "PluginSettings.fullPathToPluginDirectoryOrZip": NoValues
  "PluginSettings.chooseDirectory": NoValues
  "PluginSettings.chooseZip": NoValues
  "PluginSettings.pluginsRunLocalCodeAndReceiveCredentialsFor": NoValues
  "PluginSettings.iTrustThisPluginAndItsSource": { value1: unknown }
  "PluginSettings.processing": NoValues
  "PluginSettings.installPlugin": NoValues
  "PluginSettings.notAgentPlugins": NoValues
  "PluginSettings.loadingPlugins": NoValues
  "PluginSettings.noPluginsInstalledYet": NoValues
  "PluginSettings.failedToStart": NoValues
  "PluginSettings.bundledWithAntumi": NoValues
  "PluginSettings.pluginEnabled": NoValues
  "PluginSettings.pluginDisabled": NoValues
  "PluginSettings.checkAndUpdate": NoValues
  "PluginSettings.checkingAndUpdating": NoValues
  "PluginSettings.checkedAndAppliedAvailableUpdates": NoValues
  "PluginSettings.retryLoading": NoValues
  "PluginSettings.pluginReloaded": NoValues
  "PluginSettings.switchVersion": NoValues
  "PluginSettings.pluginVersionSwitched": NoValues
  "PluginSettings.uninstall": NoValues
  "PluginSettings.sourceSettingsCredentialsAndImportedTasksAreKept": NoValues
  "PluginSettings.confirmUninstall": NoValues
  "PluginSettings.pluginUninstalled": NoValues
  "PluginSettings.sourceSettings": NoValues
  "PluginSettings.sourceSettingsOf": { name: unknown }
  "PluginSettings.installedSummary": { count: unknown }
  "PluginSettings.installedSummaryUpdates": { count: unknown; updates: unknown }
  "PluginSettings.installOtherDescription": NoValues
  "PluginSettings.installButton": NoValues
  "PluginSettings.localOrigin": NoValues
  "PluginSettings.updateMark": { version: unknown }
  "PluginSettings.updateTo": { version: unknown }
  "PluginSettings.searchInstalled": NoValues
  "PluginSettings.moreActions": { name: unknown }
  "PluginSettings.openRepository": NoValues
  "PortsPanel.listening": NoValues
  "PortsPanel.openPage": { value1: unknown }
  "PortsPanel.terminal": { value1: unknown }
  "PortsPanel.thisIsAnAgentProcessAndCannotBe": NoValues
  "PortsPanel.stopServiceOnPort": { value1: unknown }
  "PortsPanel.stop": { value1: unknown; value2: unknown }
  "PortsPanel.service": NoValues
  "PortsPanel.theTerminalTabWillBeKept": NoValues
  "PortsPanel.stopService": NoValues
  "PortsPanel.ports": NoValues
  "PortsPanel.port": { value1: unknown; value2: unknown }
  "PortsPanel.hidePorts": NoValues
  "PortsPanel.portScope": NoValues
  "PortsPanel.allTasksAndConversations": NoValues
  "PortsPanel.currentTask": NoValues
  "PortsPanel.currentConversation": NoValues
  "PortsPanel.discovering": NoValues
  "PortsPanel.updatesEvery2Seconds": NoValues
  "PortsPanel.findingListeningPorts": NoValues
  "PortsPanel.noListeningPortsFoundStartADevelopmentService": NoValues
  "PortsPanel.listeningPortsGroups": { value1: unknown; value2: number | string }
  "ProjectConfigDialog.copyFiles": { value1: number | string }
  "ProjectConfigDialog.filesToCopy": NoValues
  "ProjectConfigDialog.projectTypeNotRecognizedUseTheExamplesIn": NoValues
  "ProjectConfigDialog.allFieldsAlreadyHaveValuesNothingChangedClear": NoValues
  "ProjectConfigDialog.filledReviewTheCommandsBeforeSaving": { value2: unknown }
  "ProjectConfigDialog.filledBasedOnReviewTheCommandsBeforeSaving": { sources: unknown; value2: unknown }
  "ProjectConfigDialog.projectConfiguration": NoValues
  "ProjectConfigDialog.inspectingProject": NoValues
  "ProjectConfigDialog.suggestFromProject": NoValues
  "ProjectConfigDialog.cannotReadExistingFileSavingOverwritesItWith": { value1: unknown }
  "ProjectConfigDialog.filesToCopyIntoANewWorktree": { value1: unknown }
  "ProjectConfigDialog.onePerLineRelativeToProjectRootE": NoValues
  "ProjectConfigDialog.setupRunOnceAfterCreatingAWorktree": { value1: unknown }
  "ProjectConfigDialog.forExampleInstallDependencies": NoValues
  "ProjectConfigDialog.checkRunBeforeSubmittingATaskForReview": { value1: unknown }
  "ProjectConfigDialog.onFailureKeepRunningAndSendOutputTo": NoValues
  "ProjectConfigDialog.commandsRunInYourLoginShellAtThe": NoValues
  "ProjectPicker.noProject": NoValues
  "ProjectPicker.absoluteProjectPathEGIdeaprojectsApp": NoValues
  "ProjectPicker.projectPath": NoValues
  "ProjectPicker.add": NoValues
  "ProjectPicker.addProject": NoValues
  "ProjectPicker.recent": NoValues
  "ProjectPicker.removeFromRecentProjectsExistingTasksAndConversations": NoValues
  "ProjectPicker.removeFromRecentProjects": { value1: unknown }
  "ProjectPicker.primaryProject": { value1: unknown }
  "ProjectPicker.rightClickToMakePrimary": NoValues
  "ProjectPicker.primaryProjectIsFixedAfterTheConversationStarts": NoValues
  "ProjectPicker.primaryProject_1427": NoValues
  "ProjectPicker.removeProjectKeepsDirectoryAndExistingWorktrees": NoValues
  "ProjectPicker.remove": { value1: unknown }
  "ProjectPicker.makePrimaryProject": NoValues
  "ProjectPicker.noProject_1431": { value1: unknown }
  "ProjectPicker.addProject_1432": NoValues
  "ProjectPicker.notSet": NoValues
  "ProjectRunNotice.runningProjectSetupAgentStartsAfterward": NoValues
  "ProjectRunNotice.runningProjectChecksSubmittingForReviewAfterThey": NoValues
  "RequestPopup.openInAntumi": NoValues
  "RequestPopup.collapseShowAgainForNewRequests": NoValues
  "RequestPopup.waitingOnYou": { count: unknown }
  "RequestPopup.agentsWorking": { count: unknown }
  "RequestPopup.newReplies": { count: number | string }
  "RequestPopup.replied": NoValues
  "RequestPopup.agentsAtWork": NoValues
  "RoutinesSection.openConversation": NoValues
  "RoutinesSection.noRunsYet": NoValues
  "RoutinesSection.read": NoValues
  "RoutinesSection.copy": NoValues
  "RoutinesSection.earlier": NoValues
  "RoutinesSection.collapseHistory": NoValues
  "RoutinesSection.expandHistory": NoValues
  "RoutinesSection.unreadRuns": { value1: unknown }
  "RoutinesSection.conversationsCreatedByThisRoutineReturnToThe": NoValues
  "RoutinesSection.markAllAsRead": NoValues
  "RoutinesSection.enable": NoValues
  "RoutinesSection.runImmediatelyIgnoringTimeAndQuota": NoValues
  "RoutinesSection.manualOnly": NoValues
  "RoutinesSection.noAutomaticRuns": NoValues
  "RoutinesSection.automaticRuns": NoValues
  "RoutinesSection.automaticFor": { title: unknown }
  "RoutinesSection.runOnce": NoValues
  "RoutinesSection.runOnceFor": { title: unknown }
  "RoutinesSection.lastFailure": { reason: unknown }
  "RoutinesSection.pausedByFailures": { count: unknown }
  "RoutinesSection.pausedFor": { reason: unknown }
  "RoutinesSection.templates": NoValues
  "RoutinesSection.mine": NoValues
  "RoutinesSection.routineList": NoValues
  "RoutinesSection.mine_1485": { value1: unknown }
  "RoutinesSection.show": NoValues
  "RoutinesSection.noRoutinesYetClickNewToSetRecurring": NoValues
  "RoutinesSection.blankHint": NoValues
  "RoutinesEntry.scheduled": NoValues
  "RoutinesEntry.unreadRuns": { unread: unknown }
  "RoutinesEntry.schedulesFailedToStart": { failed: number | string }
  "RoutinesView.scheduledPermissions": { value1: unknown; settings: string; link: MessageTag }
  "RoutinesView.nothingRunsWhileTheComputerSleepsOnlyThe": { link: MessageTag }
  "RoutinesView.newRoutine": NoValues
  "SchedulesPanel.changeTime": NoValues
  "SchedulesPanel.moveEarlier": NoValues
  "SchedulesPanel.moveLater": NoValues
  "SchedulesPanel.startNow": NoValues
  "SchedulesPanel.startNowIgnoringTimeAndQuota": NoValues
  "SchedulesPanel.runASpecifiedTaskOrConversationOnceStarts": { value1: unknown; settings: string; link: MessageTag }
  "SchedulesPanel.keepComputerAwakeIsOffSchedulesWillNot": { link: MessageTag }
  "SchedulesPanel.waiting": NoValues
  "SchedulesPanel.waiting_1507": { value1: unknown }
  "SchedulesPanel.noWaitingSchedulesUseTheClockIconIn": NoValues
  "SchedulesPanel.recent": NoValues
  "SchedulesPanel.recent_1510": { value1: unknown; value2: unknown }
  "SchedulesPanel.clearHistory": NoValues
  "SelectionComment.commentOnThisPassage": NoValues
  "SelectionComment.commentOnThisPassageEnterToAddQuote": NoValues
  "SelectionComment.quote": NoValues
  "SelectionComment.addQuote": NoValues
  "SelectionComment.addQuoteEnter": NoValues
  "SelectionComment.selectedText": NoValues
  "SessionTerminal.2mProcessExitedCode0m": { value1: unknown }
  "SessionTerminal.2mSessionEnded0m": NoValues
  "SessionTerminal.cannotConnectToSession": { value1: unknown }
  "SettingsControls.decrease": NoValues
  "SettingsControls.increase": NoValues
  "SettingsControls.resetToDefault": { label: unknown }
  "SettingsControls.resetToDefault_1523": NoValues
  "AntumiToolSettings.builtInTools": NoValues
  "AntumiToolSettings.title": NoValues
  "AntumiToolSettings.description": NoValues
  "AntumiToolSettings.count": { count: number | string }
  "AntumiToolSettings.todos": NoValues
  "AntumiToolSettings.todosDescription": NoValues
  "AntumiToolSettings.fast": NoValues
  "AntumiToolSettings.fastDescription": NoValues
  "AntumiToolSettings.history": NoValues
  "AntumiToolSettings.historyDescription": NoValues
  "AntumiToolSettings.terminal": NoValues
  "AntumiToolSettings.terminalDescription": NoValues
  "AntumiToolSettings.pullRequests": NoValues
  "AntumiToolSettings.pullRequestsDescription": NoValues
  "AntumiToolSettings.browser": NoValues
  "AntumiToolSettings.browserDescription": NoValues
  "AntumiToolSettings.management": NoValues
  "AntumiToolSettings.managementAllOff": NoValues
  "AntumiToolSettings.managementOn": { value1: unknown }
  "AntumiToolSettings.profiles": NoValues
  "AntumiToolSettings.profilesDescription": NoValues
  "AntumiToolSettings.squads": NoValues
  "AntumiToolSettings.squadsDescription": NoValues
  "AntumiToolSettings.schedules": NoValues
  "AntumiToolSettings.schedulesDescription": NoValues
  "AntumiToolSettings.routines": NoValues
  "AntumiToolSettings.routinesDescription": NoValues
  "AntumiToolSettings.skills": NoValues
  "AntumiToolSettings.skillsDescription": NoValues
  "AntumiToolSettings.chatCommands": NoValues
  "AntumiToolSettings.chatCommandsDescription": NoValues
  "SourceSettingsList.sourceSettings": { name: unknown }
  "SourceSettingsList.notSetUp": NoValues
  "SourceSettingsList.signedIn": NoValues
  "SourceSettingsList.notSyncing": NoValues
  "SourceSettingsList.syncFailed": NoValues
  "SourceSettingsList.instances": { count: number | string }
  "Sidebar.resizeSidebar": NoValues
  "Sidebar.sidebarWidthPixels": { shown: unknown }
  "Sidebar.mainMenu": NoValues
  "Sidebar.showConversations": NoValues
  "Sidebar.hideConversations": NoValues
  "Sidebar.dragToResizeDoubleClickToReset": NoValues
  "TitleBar.running": { count: unknown }
  "TitleBar.waiting": { count: unknown }
  "TitleBar.openOverview": NoValues
  "TitleBar.new": NoValues
  "SidebarDiscussions.deleteGroupChatMemberConversationsAndPostsAre": { value1: unknown }
  "SidebarDiscussions.aMemberNeedsYourApproval": NoValues
  "SidebarDiscussions.aMemberIsSpeaking": NoValues
  "SidebarDiscussions.actionsForGroupChat": { value1: unknown }
  "SidebarDiscussions.newGroupChatWithTheSameMembers": NoValues
  "SidebarDiscussions.waitUntilMembersFinishOrPauseFirst": NoValues
  "SidebarDiscussions.deleteGroupChat": NoValues
  "SidebarSearch.clear": NoValues
  "SidebarTasks.tasks": { value1: unknown }
  "SidebarTasks.needYourResponse": { waiting: unknown }
  "SidebarTasks.tasksNeedYourResponse": { waiting: number | string }
  "SmallModelStats.smallModelUsage": NoValues
  "SmallModelStats.estimatedAtApiListPrices": NoValues
  "SmallModelStats.savingsAreCalculatedPerRequestAndFlooredAt": { value1: unknown }
  "SmallModelStats.purpose": NoValues
  "SmallModelStats.cost": NoValues
  "SmallModelStats.estimatedSavings": NoValues
  "SmallModelStats.pluginRow": NoValues
  "SmallModelStats.unavailable": NoValues
  "SmallModelStats.translationCountsOnlyTheModelPriceDifferenceCommit": NoValues
  "SourceInboxView._1782": { day: unknown; value1: unknown }
  "SourceInboxView.openIn": { name: unknown }
  "SourceInboxView.updated": { value1: unknown }
  "SourceInboxView.investigating": NoValues
  "SourceInboxView.taskSources": NoValues
  "SourceInboxView.syncFailed": NoValues
  "SourceInboxView.inbox": { name: unknown }
  "SourceInboxView.pending": { value1: unknown }
  "SourceInboxView.syncing": NoValues
  "SourceInboxView.sync": { value1: unknown }
  "SourceInboxView.syncNow": NoValues
  "SourceInboxView.settings": { name: unknown }
  "SourceInboxView.syncFailed_1794": { reason: unknown; link: MessageTag }
  "SourceInboxView.viewConversation": NoValues
  "SourceInboxView.importTask": NoValues
  "SourceInboxView.investigateInChat": NoValues
  "SourceInboxView.openAReadOnlyConversationToInvestigateFix": NoValues
  "SourceInboxView.dismiss": NoValues
  "SourceInboxView.noNewIssuesAllMatchingIssuesHaveBeen": NoValues
  "SourceInboxView.issuesAppearHereAfterASuccessfulSync": NoValues
  "SourceInboxView.runningFirstSync": NoValues
  "SourceInboxView.viewDismissed": { count: unknown }
  "SourceInboxView.collapseDismissed": { count: unknown }
  "SourceInboxView.restore": NoValues
  "SourceInboxView.issuesSyncedFromTaskSourcesImportAsTasks": NoValues
  "SourceInboxView.noTaskSourceConnectedConfigureASiteAnd": NoValues
  "SourceInboxView.installASourcePluginFirst": NoValues
  "SourceInboxView.goToSettings": NoValues
  "SourceInboxView.importedAsTaskChooseItsProjectsNext": { title: unknown; link: MessageTag }
  "SourceInboxView.openTask": NoValues
  "SourceInboxView.monthAndDay": { value1: unknown; value2: unknown }
  "SourceInboxView.typeFilter": NoValues
  "SourceInboxView.allTypes": NoValues
  "SourceInboxView.otherType": NoValues
  "SourceLoginDialog.signInTo": { value1: unknown }
  "SourceLoginDialog.signInFailed": { value1: unknown }
  "SourceLoginDialog.signedIn": { value1: unknown }
  "SourceLoginDialog.connecting": NoValues
  "SourceSnapshotCard.original": { value1: unknown }
  "SourceSnapshotCard.original_1826": { value1: unknown; value2: unknown }
  "SourceSnapshotCard.fetched": { value1: unknown }
  "SourceSnapshotCard.fetchAgain": NoValues
  "SourceSnapshotCard.originalContentIsEmpty": NoValues
  "SourceSnapshotCard.original_1830": { value1: unknown; value2: unknown }
  "SourceSnapshotCard.imagesFromProvidedAsReferenceLikeTheOriginal": { value2: number | string; value1: unknown }
  "SourceSnapshotCard.from": { value1: unknown }
  "SourceSnapshotCard.comments": { count: unknown }
  "SourceSnapshotCard.commentImages": { count: number }
  "SquadLaunchDialog.assignPlanningToSquad": NoValues
  "SquadLaunchDialog.assignToDevelopmentSquad": NoValues
  "SquadLaunchDialog.useASingleAgent": NoValues
  "SquadLaunchDialog.chooseSquad": NoValues
  "SquadLaunchDialog.members": { value1: number | string }
  "SquadLaunchDialog.developmentPermissions": NoValues
  "SquadLaunchDialog.automatic": NoValues
  "SquadLaunchDialog.recommended": { strong: MessageTag; detail: unknown }
  "SquadLaunchDialog.planWithTheLeaderFirst": NoValues
  "SquadLaunchDialog.theLeaderReadsCodeAndDiscussesThePlan": NoValues
  "SquadLaunchDialog.leaderPlanUnsupported": NoValues
  "SquadLaunchDialog.memberReadOnlyUnsupported": { name: unknown; agent: unknown }
  "SquadLaunchDialog.editSquad": NoValues
  "SquadLaunchDialog.memberMode": { name: unknown; mode: unknown }
  "SquadLaunchDialog.startDirectly": NoValues
  "SquadLaunchDialog.theLeaderBreaksDownTaskDetailsAndAssigns": NoValues
  "SquadLaunchDialog.coordinatesMembersUsingTheSquadSModelsAnd": { value1: unknown; value2: number | string; value3: unknown }
  "SquadLaunchDialog.developmentPermissionsApplyAfterPlanApproval": NoValues
  "SquadLaunchDialog.thisProjectIsNotAGitRepositoryChanges": NoValues
  "SquadLaunchDialog.createADevelopmentSquadFirst": NoValues
  "SquadLaunchDialog.startPlanning": NoValues
  "SquadWorkPanel.developing": NoValues
  "SquadWorkPanel.awaitingReview": NoValues
  "SquadWorkPanel.paused": NoValues
  "SquadWorkPanel.ended": NoValues
  "SquadWorkPanel.working": NoValues
  "SquadWorkPanel.preparing": NoValues
  "SquadWorkPanel.queued": NoValues
  "SquadWorkPanel.idle": NoValues
  "SquadWorkPanel.waitingForYourAnswer": { value1: unknown }
  "SquadWorkPanel.queued_1859": { value1: unknown }
  "SquadWorkPanel.done": NoValues
  "SquadWorkPanel.failed": NoValues
  "SquadWorkPanel.retried": NoValues
  "SquadWorkPanel.openSConversation": { value1: unknown }
  "SquadWorkPanel.leader": NoValues
  "SquadWorkPanel.changeModel": NoValues
  "SquadWorkPanel.changeMemberModel": { name: unknown }
  "SquadWorkPanel.taskModel": NoValues
  "SquadWorkPanel.modelBusy": NoValues
  "SquadWorkPanel.leaderModelHint": NoValues
  "SquadWorkPanel.memberModelHint": NoValues
  "SquadWorkPanel.working_1865": { working: unknown }
  "SquadWorkPanel.queued_1866": { queued: unknown }
  "SquadWorkPanel.completed": { done: unknown }
  "SquadWorkPanel.grant": NoValues
  "SquadWorkPanel.confirmGrant": { name: unknown }
  "SquadWorkPanel.memberWider": { value1: unknown; value2: unknown; value3: unknown; value4: unknown }
  "SquadWorkPanel.memberKeepsMode": { value1: unknown; value2: unknown }
  "SquadWorkPanel.pastRuns": NoValues
  "SquadWorkPanel.teamPaused": NoValues
  "SquadWorkPanel.retryingLeader": NoValues
  "SquadWorkPanel.wakeTimeout": NoValues
  "SquadWorkPanel.resumeSquad": NoValues
  "SquadWorkPanel.stopSquad": NoValues
  "SquadWorkPanel.work": NoValues
  "SquadWorkPanel.inProgress": { value1: unknown }
  "SquadWorkPanel.ended_1873": { value1: unknown }
  "SquadWorkPanel.earlierEntries": { value1: unknown }
  "SquadWorkPanel.deliverySummary": NoValues
  "SquadWorkPanel.noSquadRunHistoryYet": NoValues
  "StatusBar.connectingToAntumiCoreReconnectsAutomaticallyAfterDisconnection": NoValues
  "StatusBar.lastConnectionFailure": { value1: unknown }
  "StatusBar.noRunningAntumiCoreFoundStartPnpmDev": NoValues
  "StatusBar.help": NoValues
  "StatusBar.feedbackTooltip": NoValues
  "StatusBar.joinCommunity": NoValues
  "StatusBar.submitGitHubIssue": NoValues
  "StatusBar.scanCommunityQr": NoValues
  "StatusBar.communityQr": NoValues
  "StatusBar.settings": NoValues
  "StatusBar.manageDevelopmentServicePorts": NoValues
  "StatusBar.agentsWorking": { value1: unknown }
  "StatusBar.schedulesPending": { value1: number | string }
  "StatusBar.keepingAwake": { value1: unknown }
  "StatusBar.keepAwake": { value1: unknown }
  "StatusBar.manageAntumiWorktrees": NoValues
  "StatusBar.worktrees": { count: number | string; value2: unknown }
  "StatusBar.cleanable": { cleanable: unknown }
  "StatusBar.manageScheduledTasksAndConversations": NoValues
  "StatusBar.schedules": { waiting: number | string }
  "StatusBar.failedToStart": { failed: unknown }
  "StatusBar.uncommittedFiles": { count: number | string }
  "StatusBar.filesWithUncommitted": { count: number | string }
  "StatusIcon.waitingForTasksToFinish": { waiting: number | string }
  "TaskActions.waitingFor": { value1: unknown }
  "TaskActions.waitingForTask": { title: unknown; until: string }
  "TaskActions.accept": NoValues
  "TaskActions.markDone": NoValues
  "TaskActions.cannotYet": { label: unknown; reason: unknown }
  "TaskActions.cannotYet_1957": { label: unknown }
  "TaskActions.viewPlanning": NoValues
  "TaskActions.startExecution": NoValues
  "TaskActions.answer": NoValues
  "TaskActions.submitForReview": NoValues
  "TaskActions.deleteTaskExistingWorktreesAreKept": { value1: unknown }
  "TaskActions.deleteRunningTaskExistingWorktreesAreKept": { value1: unknown }
  "TaskActions.agentWillStop": NoValues
  "TaskActions.cancelTaskChatHistoryAndWorktreesAreKept": { value1: unknown; stops: unknown }
  "TaskActions.reopen": NoValues
  "TaskActions.cancelTask": NoValues
  "TaskActions.redo": NoValues
  "TaskActions.redoFromScratchSaveThisAttemptSChanges": NoValues
  "TaskActions.discardThisResultAndCreateASuccessorTask": NoValues
  "TaskActions.redoTask": NoValues
  "TaskActions.redoFromScratch": NoValues
  "TaskActions.agentStopsThisAttemptSChangesIncludingUncommitted": { value1: unknown }
  "TaskActions.createATaskInheritingTheTitleDetailsProjects": NoValues
  "TaskActions.whyRedoOptionalSharedWithTheNextAgent": NoValues
  "TaskActions.back": NoValues
  "TaskActions.redoing": NoValues
  "TaskActions.planningViewConversation": { value1: unknown }
  "TaskActions.planningViewConversation_1979": NoValues
  "TaskActions.use": { value1: unknown; value2: unknown }
  "TaskActions.scheduled": { value1: unknown; state: unknown }
  "TaskActions.viewScheduledExecution": NoValues
  "TaskActions.scheduled_1983": { state: unknown }
  "TaskActions.scheduleExecution": NoValues
  "TaskActions.cannotScheduleYet": { reason: unknown }
  "TaskActions.scheduleExecutionWhenQuotaResetsOrAtA": NoValues
  "TaskActions.cannotScheduleYet_1987": NoValues
  "TaskActions.implementTheSavedPlanWhenDueWithoutPlanning": NoValues
  "TaskActions.implementTaskDetailsWhenDueWithoutPlanningAgain": NoValues
  "TaskActions.startAnalysis": NoValues
  "TaskActions.executeDirectly": NoValues
  "TaskActions.chooseHowToStart": NoValues
  "TaskActions.howToStart": NoValues
  "TaskActions.dependenciesAreUnfinishedOnlyPlanningIsAvailableNow": NoValues
  "TaskActions.planFirst": NoValues
  "TaskActions.thisTaskSWorktrees": { value1: number | string }
  "TaskActions.thisTaskSWorktree": NoValues
  "TaskActions.exportChatMarkdown": NoValues
  "TaskActions.exportedPlan": NoValues
  "TaskActions.chatChangedDuringExport": NoValues
  "TaskActions.exportedImages": { count: unknown }
  "TaskActions.incompleteTurn": NoValues
  "TaskActions.noMessagesToExport": NoValues
  "TaskActions.copyTaskId": { value1: unknown; value2: unknown }
  "TaskActions.cleanWorktree": { value1: unknown; value2: unknown }
  "TaskActions.branchKept": NoValues
  "TaskActions.deleteTask": { value1: unknown }
  "TaskActions.viewDetails": NoValues
  "TaskActions.viewChat": NoValues
  "TaskActions.status": NoValues
  "TaskActions.actionsForTask": { value1: unknown }
  "TaskActions.copyTaskId_2008": NoValues
  "TaskActions.cleanWorktree_2009": NoValues
  "TaskActions.deleteTask_2010": NoValues
  "TaskActions.retryTeamStart": NoValues
  "TaskActivity.running": NoValues
  "TaskActivity.agentsRunning": { value1: unknown }
  "TaskAlerts.waitingForYourReply": NoValues
  "TaskAlerts.agentFinishedThisTurnAndAwaitsYourReply": NoValues
  "TaskAlerts.needsYourAttention": NoValues
  "TaskAlerts.automationStoppedAwaitsYou": NoValues
  "TaskAlerts.unattributedReplyAwaitsYou": NoValues
  "TaskAlerts.awaitingIssueReply": NoValues
  "TaskAlerts.askedOnIssueAwaitsReply": NoValues
  "TaskBoard.backToTaskBoardEsc": NoValues
  "TaskBoard.view": NoValues
  "TaskBoard.board": NoValues
  "TaskBoard.list": NoValues
  "TaskBoard.table": NoValues
  "TaskBoard.swimlanes": NoValues
  "TaskBoard.primaryProject": NoValues
  "TaskBoard.action": NoValues
  "TaskBoard.byRecentActivity": NoValues
  "TaskBoard.byCreationTime": NoValues
  "TaskBoard.byTitle": NoValues
  "TaskBoard.titleSourceKeyOrTaskId": NoValues
  "TaskBoard.newTask": { value1: unknown }
  "TaskBoard.empty": NoValues
  "TaskBoard.showEarlier": { hidden: unknown }
  "TaskBoard.planSaved": NoValues
  "TaskBoard.sourceInvestigation": NoValues
  "TaskBoard.planning": NoValues
  "TaskBoard.waitingForDependencies": NoValues
  "TaskBoard.dependencies": { titles: unknown }
  "TaskBoard.filterByProject": NoValues
  "TaskBoard.allProjects": NoValues
  "TaskBoard.filterByAgent": NoValues
  "TaskBoard.allAgents": NoValues
  "TaskDetail.autoRun": NoValues
  "TaskDetail.autoRunHint": NoValues
  "TaskDetail.autoRunNeedsDependencies": NoValues
  "TaskDetail.autoRunUnsupportedAgent": NoValues
  "TaskDetail.autoRunCancelled": NoValues
  "TaskDetail.saved": NoValues
  "TaskDetail.saveFailedRetriesAutomaticallyAfterCoreReconnects": NoValues
  "TaskDetail.cancelled": { next: unknown }
  "TaskDetail.cancelledBecause": { reason: unknown; next: unknown }
  "TaskDetail.cancelledReopen": { link: MessageTag }
  "TaskDetail.cancelledBecauseReopen": { reason: unknown; link: MessageTag }
  "TaskDetail.continuedByThisWorktreeRemainsOnDisk": { value1: unknown }
  "TaskDetail.redoneTimes": { count: number | string; previous: unknown }
  "TaskDetail.redoneTimesBecause": { count: number | string; reason: unknown; previous: unknown }
  "TaskDetail.previousChangesAreOnBranch": { value1: unknown }
  "TaskDetail.redoneFromAbandoned": { task: unknown }
  "TaskDetail.redoneFromAbandonedBecause": { task: unknown; reason: unknown }
  "TaskDetail.taskProperties": NoValues
  "TaskDetail.dependencies": NoValues
  "TaskDetail.dependents": NoValues
  "TaskDetail.created": { value1: unknown }
  "TaskDetail.goalContextAcceptanceCriteriaImportantFilesMarkdownSupported": NoValues
  "schedules.executeAfterDependencies": NoValues
  "schedules.tomorrow": { clock: unknown }
  "schedules.startAfter": { value1: unknown }
  "schedules.waitingForQuotaReset": { value1: unknown }
  "schedules.couldNotStartRetryingLater": { value1: unknown }
  "schedules.waitingBehind": { value1: unknown }
  "schedules.startWhenQuotaResets": NoValues
  "schedules.startingSoonSchedulesForTheSameAgentRun": NoValues
  "schedules.started": { value1: unknown }
  "schedules.executeTask": NoValues
  "schedules.openAConversationWithInstructions": NoValues
  "schedules.resumeFromInterruptionAfterQuotaResets": NoValues
  "schedules.resumeAndSend": NoValues
  "schedules.send": NoValues
  "schedules.with": { pictures: unknown }
  "schedules.resumeAndSend_2646": NoValues
  "schedules.send_2647": NoValues
  "schedules.resumeFromInterruption": NoValues
  "schedules.approvePlanOrStartImplementation": NoValues
  "schedules.resume": NoValues
  "schedules.couldNotResumeAfterQuotaReset": NoValues
  "schedules.scheduleFailedToStart": NoValues
  "TaskChat.teamPlanReady": NoValues
  "TaskChat.assignedToDevelopmentSquad": NoValues
  "TaskChat.savedExecuteAfterDependenciesFinish": NoValues
  "TaskChat.uncommittedTaskWorktreeChangesClickToViewIn": NoValues
  "TaskChat.chat": { value1: unknown }
  "TaskChat.leaderIsPlanning": NoValues
  "TaskChat.readOnlyPlanning": NoValues
  "TaskChat.viewSquadInInspector": NoValues
  "TaskChat.backToLeader": NoValues
  "TaskChat.loadingMemberConversation": NoValues
  "TaskChat.theLeaderCoordinatesMemberAssignmentsReturnToThe": NoValues
  "TaskChat.startingSyncingCodeAndPreparingWorkspaceThisMay": { value1: unknown }
  "TaskChat.loadingChatHistory": NoValues
  "TaskInspector.thisTaskHasNoWorktreeYetAgentChanges": NoValues
  "TaskInspector.since": { value1: unknown }
  "TaskInspector.changes": NoValues
  "TaskInspector.noChangesFromStartingPoint": NoValues
  "TaskInspector.taskInspector": NoValues
  "TaskPlanCard.approvedPlan": NoValues
  "TaskPlanCard.savedPlan": NoValues
  "TaskPlanCard.sharedWithAgentWhenExecutionStarts": NoValues
  "TaskPlanCard.chooseDevelopmentSquad": NoValues
  "TaskQuickAdd.writeATask": { value1: unknown }
  "TaskQuickAdd.newTaskTitle": NoValues
  "TaskQuickAdd.whatNeedsDoingOneSentenceIsEnough": NoValues
  "TaskQuickAdd.create": { value1: unknown }
  "TaskQuickAdd.moreOptions": { value1: unknown }
  "TaskQuickAdd.collapse": { value1: unknown }
  "TaskQuickAdd.projectsForNewTask": NoValues
  "TaskQuickAdd.chooseProject": NoValues
  "TaskQuickAdd.noProjectChooseLater": NoValues
  "TaskStarts.chooseStartingPoint": NoValues
  "TaskStarts.default": { value1: unknown }
  "TaskStarts.projectSCurrentBranch": { value1: unknown }
  "TaskStarts.useWhicheverBranchIsCheckedOutInThis": NoValues
  "TaskStarts.task": { value1: unknown }
  "TaskStarts.localAndRemoteBranchesRemoteBranchesAreFetched": NoValues
  "TaskStarts.startingPointFor": { value1: unknown; value2: unknown }
  "TaskStarts.whereToBranchTheTaskFor": { value1: unknown }
  "TaskStarts.dependencyTaskChangesAreNotIncluded": NoValues
  "TaskStarts.reference": NoValues
  "TaskStarts.referenceDescription": NoValues
  "TaskStarts.needsReference": NoValues
  "TaskStarts.aFolderThatIsNoGitRepository": NoValues
  "TaskStarts.startingPoint": NoValues
  "OtherProjectsHint.summary": { value1: unknown }
  "OtherProjectsHint.detail": { value1: unknown }
  "TerminalCommandsMenu.insertIntoCommandLineWithoutPressingEnter": { value1: unknown }
  "TerminalCommandsMenu.insert": NoValues
  "TerminalCommandsMenu.edit": { title: unknown }
  "TerminalCommandsMenu.confirmDeletionOf": { title: unknown }
  "TerminalCommandsMenu.delete": { title: unknown }
  "TerminalCommandsMenu.clickAgainToDelete": NoValues
  "TerminalCommandsMenu.editSavedCommand": NoValues
  "TerminalCommandsMenu.addSavedCommand": NoValues
  "TerminalCommandsMenu.commandEGPnpmDevCore": NoValues
  "TerminalCommandsMenu.nameOptionalEGStartCore": NoValues
  "TerminalCommandsMenu.runDirectly": { value1: unknown }
  "TerminalCommandsMenu.clickToRun": NoValues
  "TerminalCommandsMenu.insertIntoCommandLineEditBeforePressingEnter": NoValues
  "TerminalCommandsMenu.showInTerminals": NoValues
  "TerminalCommandsMenu.allTerminals": NoValues
  "TerminalCommandsMenu.only": { value1: unknown }
  "TerminalCommandsMenu.currentProject": NoValues
  "TerminalCommandsMenu.terminalIsNotConnectedYetTryAgainShortly": NoValues
  "TerminalCommandsMenu.savedCommands": NoValues
  "TerminalCommandsMenu.searchSavedCommandsEnterToRunTheFirst": NoValues
  "TerminalCommandsMenu.searchSavedCommands": NoValues
  "TerminalCommandsMenu.noMatchingCommands": NoValues
  "TerminalCommandsMenu.noSavedCommandsAvailableForThisTerminal": NoValues
  "TerminalCommandsMenu.addSavedCommand_2121": { value1: unknown; value2: unknown }
  "TerminalCommandsMenu.selectedTerminalTextIsFilledInAutomatically": NoValues
  "TerminalPanel.quotedIn": { title: unknown }
  "TerminalPanel.quotedInComposer": NoValues
  "TerminalPanel.quoteInChat": { value1: unknown }
  "TerminalPanel.quoteInComposer": { title: unknown }
  "TerminalPanel.quoteInChatComposer": NoValues
  "TerminalPanel.openAConversationBeforeQuoting": NoValues
  "TerminalPanel.ended": { value1: unknown }
  "TerminalPanel.exitCode": { value1: unknown }
  "TerminalPanel.agentRun": { value1: unknown }
  "TerminalPanel.closeTerminal": { value1: unknown }
  "TerminalPanel.closeEndThisTerminal": NoValues
  "TerminalPanel.newTerminal": NoValues
  "TerminalPanel.hideTerminal": NoValues
  "TerminalPanel.hideTerminalKeepsRunning": NoValues
  "TitleNamingSettings.conversationTitleNaming": NoValues
  "TitleNamingSettings.whenOffUseTheFirstMessageWhenOn": NoValues
  "TitleNamingSettings.summarizeFirstTurn": NoValues
  "TitleNamingSettings.updateEveryTurn": NoValues
  "TodoPanel.needsYou": NoValues
  "TodoPanel.agentCanDo": NoValues
  "TodoPanel.incompleteGroups": { left: unknown; value2: number | string }
  "TodoPanel.add": NoValues
  "TodoPanel.noToDosYetWhenAgentListsThings": NoValues
  "TodoPanel.completedGroups": { value1: unknown }
  "TodoPanel.deleteToDoGroup": { value1: unknown }
  "TodoPanel.markAllOfIncomplete": { value1: unknown }
  "TodoPanel.markAllOfComplete": { value1: unknown }
  "TodoPanel.groupTitle": NoValues
  "TodoPanel.clickToEditTitle": NoValues
  "TodoPanel.addItem": NoValues
  "TodoPanel.deleteGroup": NoValues
  "TodoPanel.newItem": NoValues
  "TodoPanel.markIncomplete": NoValues
  "TodoPanel.markComplete": NoValues
  "TodoPanel.thisItem": NoValues
  "TodoPanel.assignToAgentPutInComposerForIt": NoValues
  "TodoPanel.titleEGBeforeRelease": NoValues
  "TodoPanel.items": NoValues
  "TodoPanel.oneItemPerLine": NoValues
  "TodoPanel.locateInChat": NoValues
  "TranslateButton.translatedBy": { value1: unknown }
  "TranslateButton.translatedByThisAgentSDefaultModel": NoValues
  "TranslateButton.viewTranslation": { by: unknown }
  "TranslateButton.viewOriginalTranslationBy": { by: unknown }
  "TranslateButton.clickToRetry": { value1: unknown }
  "TranslateButton.translateUsingThisAgentSSmallModel": { what: unknown }
  "TranslateButton.retryTranslation": NoValues
  "UsageBar.toppedUpBalance": NoValues
  "UsageBar.grantedBalance": NoValues
  "UsageBar.signInCredentialsExpiredRunToRefresh": { value1: unknown }
  "UsageBar.providerKeyRejected": NoValues
  "UsageBar.failedToLoadRetriesAutomatically": NoValues
  "UsageBar.noExpirationDate": NoValues
  "UsageBar.expired": NoValues
  "UsageBar.expiresLeft": { value1: unknown; value2: unknown; time: unknown; value4: unknown }
  "UsageBar.usingResetCard": { value1: unknown }
  "UsageBar.confirmUse": NoValues
  "UsageBar.upgradeClaudeCodeToSeeAvailableResetCards": NoValues
  "UsageBar.resetCardsAvailable": { value1: unknown }
  "UsageBar.resetCards": NoValues
  "UsageBar.moreWithoutExpirationDates": { unlisted: unknown }
  "UsageBar.useOneResetCard": NoValues
  "UsageBar.upcomingSource": NoValues
  "UsageBar.latestSource": NoValues
  "UsageBar.basedOnAnnouncementsOnXUnofficialInformationData": { value1: unknown; value2: unknown }
  "UsageBar.dataSources": NoValues
  "UsageBar.advice": NoValues
  "UsageBar.dataAsOf": { value1: unknown }
  "UsageBar.runsOutAt": { value1: unknown }
  "UsageBar.updatedAgo": { value1: unknown }
  "UsageBar.usageQuota": { value1: unknown }
  "UsageBar.usedAndElapsed": { used: unknown; elapsed: unknown }
  "UsageBar.aboutTheMeters": NoValues
  "UsageBar.meterHintUsed": NoValues
  "UsageBar.meterHintRemaining": NoValues
  "UsageBar.refreshing": NoValues
  "UsageBar.refreshNow": NoValues
  "UsageBar.resetCards_2190": { value1: unknown }
  "UsageBar.resettingSoon": NoValues
  "UsageBar.quotaAdviceAvailable": NoValues
  "UsageBar.agentUsageQuota": NoValues
  "UsageBar.loadingUsageQuota": NoValues
  "UsageBar.noSignInDetectedForUsageQuotaAppears": { value1: unknown }
  "UtilityPanelDock.resizeAnd": { value1: unknown; value2: unknown }
  "UtilityPanelDock.uses": { value1: unknown; value2: unknown }
  "UtilityPanelDock.andToolbar": { value1: unknown; value2: unknown }
  "UtilityPanelDock.panel": { value1: unknown }
  "UtilityPanelDock.toolbar": NoValues
  "WindowBrand.expandSidebar": NoValues
  "WindowBrand.collapseSidebar": NoValues
  "WireLogView.failedToStart": NoValues
  "WireLogView.running": NoValues
  "WireLogView.truncated": NoValues
  "WireLogView.streamDeltas": NoValues
  "WireLogView.incrementalStreamedTextCombined": NoValues
  "WireLogView.copyCombinedText": NoValues
  "WireLogView.entriesTo": { value1: number | string; value2: unknown; value3: unknown }
  "WireLogView.loadingRawData": NoValues
  "WireLogView.noRawDataForThisConversationYetWhen": NoValues
  "WireLogView.agentStage": NoValues
  "WireLogView.latestStage": NoValues
  "WireLogView.searchRawData": NoValues
  "WireLogView.streamDeltas_2215": { streamCount: unknown }
  "WireLogView.claudeStreamEventKeepAliveAndCodexDelta": NoValues
  "WireLogView.copyDisplayedLinesJsonl": { value1: unknown }
  "WireLogView.showInFileManager": NoValues
  "WireLogView.loadEarlier": NoValues
  "WireLogView.noLinesContain": { value1: unknown }
  "WireLogView.onlyStreamDeltasEnableStreamDeltasAboveTo": NoValues
  "WireLogView.sentToAgentAgentOutputStderrCombinedStream": NoValues
  "WorkingSummary.membersWorking": { value1: number | string }
  "WorkingSummary.working": { value1: unknown }
  "WorktreeManager.cleanable": NoValues
  "WorktreeManager.taskCompletedOrCancelledWithNoUncommittedChanges": NoValues
  "WorktreeManager.taskOrConversationNotFound": NoValues
  "WorktreeManager.taskOrConversationDeletedWorktreeRemains": NoValues
  "WorktreeManager.needsYourAttention": NoValues
  "WorktreeManager.cleanupWouldLoseWorkCommitMoveOrDiscard": NoValues
  "WorktreeManager.taskUnfinishedOrConversationStillExistsShowingDisk": NoValues
  "WorktreeManager.branchesAndCommitsAreKeptWorktreesAreRecreated": NoValues
  "WorktreeManager.branchCleanupConfirmation": NoValues
  "WorktreeManager.deleteMergedLocalBranches": NoValues
  "WorktreeManager.branchResults": NoValues
  "WorktreeManager.branchNoBase": NoValues
  "WorktreeManager.branchNotMergedInto": { base: unknown }
  "WorktreeManager.branchNotMerged": NoValues
  "WorktreeManager.branchTaskActive": NoValues
  "WorktreeManager.branchKept": NoValues
  "WorktreeManager.branchTaskDependency": NoValues
  "WorktreeManager.branchArchived": NoValues
  "WorktreeManager.branchCheckedOut": NoValues
  "WorktreeManager.branchChanged": NoValues
  "WorktreeManager.branchCheckFailed": NoValues
  "WorktreeManager.branchDeleted": NoValues
  "WorktreeManager.clean": { subject: unknown; CLEAN_NOTE: unknown }
  "WorktreeManager.worktreesWereNotCleaned": { value1: number | string; value2: unknown }
  "WorktreeManager.clean_2235": { value1: unknown }
  "WorktreeManager.taskOrConversationDeleted": NoValues
  "WorktreeManager.planningCheckout": NoValues
  "WorktreeManager.noBranch": NoValues
  "WorktreeManager.delegation": NoValues
  "WorktreeManager.delegationOf": { title: unknown }
  "WorktreeManager.delegationParentDeleted": NoValues
  "WorktreeManager.openParentConversation": NoValues
  "WorktreeManager.openConversation": NoValues
  "WorktreeManager.openInTerminal": NoValues
  "WorktreeManager.worktrees": { value1: number | string }
  "WorktreeManager.totalUsedCleanable": { value1: unknown; value2: unknown; counting: string; value4: unknown }
  "WorktreeManager.cleanupDeletesOnlyWorktreeDirectories": { CLEAN_NOTE: unknown }
  "WorktreeManager.cleanSelected": { value1: unknown }
  "WorktreeManager.noAntumiWorktrees": NoValues
  "WorktreeManager.cleaningProgress": { done: unknown; total: unknown }
  "WorktreeManager.cleaningRow": NoValues
  "WorktreeManager.cleanedRow": NoValues
  "WorktreeManager.notCleaned": { reason: unknown }
  "WorktreeManager.freed": { size: unknown }
  "chatSurface.uncommittedProjectChangesMayIncludeYourOwnClick": NoValues
  "markdownLivePreview.clickToOpen": { PRIMARY_KEY_LABEL: unknown }
  "conversationState.justNow": NoValues
  "conversationState.now": NoValues
  "conversationState.minutesAgo": { minutes: number | string }
  "conversationState.hoursAgo": { hours: number | string }
  "conversationState.daysAgo": { days: number | string }
  "conversationState.fetchingIssue": NoValues
  "conversationState.fetchingImages": NoValues
  "conversationState.agentStartsOnceTheIssueIsIn": NoValues
  "conversationState.issueNotFetched": NoValues
  "conversationState.starting": NoValues
  "conversationState.preparingAgentYourMessageWillBeSentAfterward": NoValues
  "conversationState.awaitingApproval": NoValues
  "conversationState.delegationNeedsInput": NoValues
  "conversationState.agentHasAQuestionForYouAnswerIn": NoValues
  "conversationState.sendAMessageToContinue": NoValues
  "InvestigationPreparing.fetchingIssue": { key: unknown; source: unknown }
  "InvestigationPreparing.fetchingImages": { key: unknown }
  "InvestigationPreparing.failed": { key: unknown; error: unknown }
  "InvestigationPreparing.waitForTheIssue": NoValues
  "InvestigationPreparing.disconnected": NoValues
  "InvestigationPreparing.refreshFailed": { source: unknown }
  "InvestigationPreparing.retryAt": { time: unknown }
  "InvestigationPreparing.queued": NoValues
  "InvestigationPreparing.retryFirst": NoValues
  "coreStore.notConnectedToAntumiCore": NoValues
  "dashboardModel.unchanged": NoValues
  "dashboardModel.percentagePoints": { value1: unknown }
  "desktopBridge.thisClientCannotOpenFilesWithTheSystem": NoValues
  "desktopBridge.thisClientCannotOpenFilesWithOtherApps": NoValues
  "desktopBridge.putDroppedFailed": NoValues
  "environmentText.installGitWithYourSystemPackageManager": NoValues
  "environmentText.or": { value1: unknown; value2: unknown }
  "environmentText.foundVersionUnknown": NoValues
  "environmentText.incompatibleVersion": { status: unknown; version: unknown }
  "environmentText.standaloneCliRequired": NoValues
  "environmentText.installed": { value1: unknown }
  "environmentText.gitNotFoundTaskWorktreesCannotBeCreated": NoValues
  "environmentText.notFound": { value1: unknown }
  "environmentText.agentsAreInstalledButNoneAreSignedIn": NoValues
  "environmentText.isNotSignedIn": { value1: unknown }
  "fileActions.finder": NoValues
  "fileActions.fileExplorer": NoValues
  "fileActions.fileManager": NoValues
  "fileActions.cannotShowIn": { FILE_MANAGER: unknown; value2: unknown }
  "fileActions.copyFailedTryAgain": NoValues
  "fileSearchPanel.replace": NoValues
  "fileSearchPanel.matchCase": NoValues
  "fileSearchPanel.wholeWord": NoValues
  "fileSearchPanel.regularExpression": NoValues
  "fileSearchPanel.replaceAll": NoValues
  "fileSearchPanel.previousShiftEnter": NoValues
  "fileSearchPanel.nextEnter": NoValues
  "fileSearchPanel.closeEsc": NoValues
  "fileSearchPanel.invalidExpression": NoValues
  "fileTreeRows.onlyTheFirstEntriesAreShown": NoValues
  "initialMessages.sendIsUnfinishedTryAgain": NoValues
  "modelCostFormat.commitMessage": NoValues
  "modelCostFormat.pullRequest": NoValues
  "modelCostFormat.memory": NoValues
  "modelCostFormat.totalPricedEstimable": { value1: unknown; value2: unknown; value3: unknown }
  "modelCostFormat.estimatedAtApiListPricesSubscriptionUsageIs": NoValues
  "modelCostFormat.costMainModel": { value1: unknown; value2: unknown }
  "modelCostFormat.modelDifferenceSameUsagePricedAtMainModel": { value1: unknown; value2: unknown; value3: unknown }
  "modelCostFormat.mainContextOrCallDataMissingEstimatingModel": NoValues
  "modelCostFormat.contextSavingsTokensCallsMillionTokens": { value1: number | string; value2: unknown; value3: unknown; value4: unknown }
  "modelCostFormat.estimatedSavingsMax0ModelDifferenceContextSavings": { value1: unknown }
  "modelCostFormat.modelCallCountsAreConservativeEstimatesAssumeOne": NoValues
  "modelCostFormat.failedOrInterruptedRequestsCountReportedCostsOnly": NoValues
  "modelCostFormat.assumesAWarmCacheExcludesFutureCostsOf": NoValues
  "modelCostFormat.pricesUpdated": { value1: unknown }
  "modelCostFormat.verifiablePricesOrFullBillingDetailsAreMissing": NoValues
  "modelCostFormat.danmaku": NoValues
  "overview.awaitingApprovalAnswer": NoValues
  "overview.running": { running: unknown }
  "overview.approvalsPending": { approvals: number | string }
  "overview.awaitingAnswers": { questions: unknown }
  "overview.awaitingReplies": { replies: unknown }
  "overview.runFailed": NoValues
  "overview.unreadRuns": { value1: unknown }
  "overview.next": { value1: unknown }
  "overview.byTime": NoValues
  "overview.running_2528": { members: unknown }
  "overview.waitingForDependencies": { dependencies: number | string }
  "overview.error": NoValues
  "overview.awaitingAnswer": NoValues
  "overview.awaitingApproval": NoValues
  "overview.awaitingReply": NoValues
  "overview.tomorrow": NoValues
  "palettes.terracotta": NoValues
  "palettes.antumiDefaultNeutralGraysWithTerracotta": NoValues
  "palettes.indigo": NoValues
  "palettes.fromLinearCoolGraysWithIndigo": NoValues
  "palettes.nord": NoValues
  "palettes.fromNordPolarBlueGraysAndFrost": NoValues
  "palettes.paper": NoValues
  "palettes.warmPaperInspiredByNotionAndReadersWith": NoValues
  "palettes.catppuccin": NoValues
  "palettes.fromCatppuccinLatteAndMochaWithLavender": NoValues
  "planMarkdown.version": { version: unknown }
  "quotaAdviceText.quota": { value1: unknown }
  "quotaAdviceText.resetCreditOption": NoValues
  "quotaAdviceText.scheduledCreditOption": { at: unknown }
  "quotaAdviceText.unknownResetOption": { at: unknown }
  "quotaAdviceText.scheduledResetOption": { at: unknown }
  "quotaAdviceText.beforeExpectedReset": { value1: unknown }
  "quotaAdviceText.expectedResetFirst": NoValues
  "quotaAdviceText.isAlsoAvailable": { value1: unknown }
  "quotaAdviceText.leftResetsAtThisPaceAboutMayGo": { value1: unknown; left: unknown; reset: unknown; waste: unknown; model: unknown }
  "quotaAdviceText.beforeReset": { value1: unknown }
  "quotaAdviceText.at": { value1: unknown }
  "quotaAdviceText.atThisPaceQuotaRunsOut": { value1: unknown; at: unknown; early: unknown; value4: unknown }
  "quotaAdviceText.useForLighterWork": { other: unknown }
  "quotaAdviceText.useASmallerModelForLighterWork": NoValues
  "quotaAdviceText.5hQuotaExhaustedResets": { reset: unknown }
  "quotaAdviceText.atThisPace5hQuotaRunsOutBefore": { reset: unknown }
  "quotaAdviceText.useInTheMeantime": { other: unknown }
  "quotaAdviceText.waitUntilResetForLargeTasks": NoValues
  "quotaAdviceText.exhaustedResetsSwitchModelsFirst": { value1: unknown; reset: unknown }
  "quotaAdviceText.isUsedSwitchModelsForRoutineWorkAnd": { value1: unknown; value2: unknown; model: unknown }
  "quotaAdviceText.fastPace": NoValues
  "quotaAdviceText.atThisPaceRunsOutBeforeReset": { value1: unknown }
  "quotaAdviceText.mayGoUnused": NoValues
  "quotaAdviceText.atThisPaceAboutRemainsUnusedAtReset": { value1: unknown }
  "quotaAdviceText.quotaResetsSoonWithPlentyLeftUseThis": NoValues
  "quotaAdviceText.moreQuotaAvailableThanOtherAgents": NoValues
  "quotaNotices.quotaAdvice": { value1: unknown }
  "quotaNotices.quotaRestored": { value1: unknown }
  "quotaNotices.quotaHasResetAndIsReadyToUse": { value1: unknown }
  "requestPopup.hasAQuestion": NoValues
  "requestPopup.planAwaitingApproval": NoValues
  "requestPopup.awaitingYourPermission": NoValues
  "routineTemplates.dailyCodeReview": NoValues
  "routineTemplates.reviewCommitsMergedIntoTheMainBranchOver": NoValues
  "routineTemplates.testHealthCheck": NoValues
  "routineTemplates.runTestsAndReportFailuresAndFlakyCases": NoValues
  "routineTemplates.prActionSummary": NoValues
  "routineTemplates.listPullRequestsNeedingAttentionAndWhoShould": NoValues
  "routineTemplates.dependencyUpdateCheck": NoValues
  "routineTemplates.findAvailableUpdatesAndSecurityAdvisoriesWithoutUpgrading": NoValues
  "routineTemplates.repositoryInspection": NoValues
  "routineTemplates.findStaleBranchesUncommittedChangesAndScatteredTodos": NoValues
  "routineTemplates.releaseNotesDraft": NoValues
  "routineTemplates.draftUserFacingReleaseNotesFromCommitsSince": NoValues
  "routineTemplates.documentationSyncCheck": NoValues
  "routineTemplates.checkWhetherReadmeAndDocsMatchTheCode": NoValues
  "routineTemplates.weeklyReport": NoValues
  "routineTemplates.summarizeThisWeekSCommitsAndPrsBy": NoValues
  "inboxNews.newIssues": { count: unknown; issue: unknown }
  "squadProgress.waitingForMemberDelivery": NoValues
  "squadProgress.assignmentsQueued": { value1: number | string }
  "statFormat.lessThan1Minute": NoValues
  "statFormat.hM": { hours: unknown; value2: unknown }
  "statFormat.h": { hours: unknown }
  "taskStarts.couldNotFetchLatestCodeUsingTheLocal": NoValues
  "taskStarts.noOriginDefaultBranchBranchingFromTheProject": NoValues
  "taskStarts.noOriginDefaultBranchUsingTheProjectS": NoValues
  "taskStarts.originDefaultBranchFetchedBeforeStarting": NoValues
  "taskStarts.dependencyTaskBranch": { title: unknown }
  "taskStarts.dependencyTaskBranch_2664": NoValues
  "taskStarts.projectSCurrentBranch": NoValues
  "taskStarts.fetchBeforeStarting": NoValues
  "unifiedDiff.lineBeforeDeletion": { path: unknown; value2: unknown }
  "unifiedDiff.linesTotal": { value1: number | string }
  "unsavedEdits.couldNotSave": { value1: unknown }
  "usageFormat.dH": { value1: unknown; value2: unknown }
  "usageFormat.d": { value1: unknown }
  "usageFormat.today": { time: unknown }
  "usageFormat.thisMonth": NoValues
  "usageFormat.thisDay": NoValues
  "usageFormat.thisWeek": NoValues
  "usageFormat.resetsIn": { value1: unknown; value2: unknown }
  "usageFormat.remaining": { value: unknown }
  "usageFormat.reset5hAndWeeklyUsage": NoValues
  "usageFormat.reset5hUsage": NoValues
  "usageFormat.resetWeeklyUsage": NoValues
  "usageFormat.quotaRemainsUsingTheCardAfterExhaustionOffers": { value1: unknown }
  "usageFormat.useOneCardToImmediatelyThisCannotBe": { clears: string; room: unknown }
  "usageFormat.usedOneResetCardQuotaRestored": NoValues
  "usageFormat.noUsedQuotaToResetNoCardConsumed": NoValues
  "usageFormat.noResetCardsAvailable": NoValues
  "usageFormat.thisResetCardWasAlreadyUsedQuotaRestored": NoValues
  "usageFormat.ago": { value1: unknown }
  "usageFormat.serviceWideResetAnnouncedPosted": { value1: unknown; value2: unknown }
  "usageFormat.resetCardDistributionAnnouncedPosted": { value1: unknown; value2: unknown }
  "usageFormat.resetTypeUnknownAnnouncedPosted": { value1: unknown; value2: unknown }
  "usageFormat.expected": { value1: unknown }
  "usageFormat.latestResetCardDistributionToAllPaidAccounts": NoValues
  "usageFormat.latestServiceWideReset": NoValues
  "usageFormat.aboutChanceOfAnotherResetWithin48Hours": { value1: unknown }
  "wireEntries.start": NoValues
  "wireEntries.sentToAgent": NoValues
  "wireEntries.agentOutput": NoValues
  "wireEntries.exit": NoValues
  "wireEntries.start_2697": { value1: unknown }
  "wireEntries.exitedWithCode": { value1: unknown }
  "wireEntries.streamDeltas": { value1: unknown; value2: unknown }
  "wireEntries.originallyCharactersOnlyTheBeginningWasRecorded": { text: unknown; value2: unknown }
  "worktreeGroups.itsRepositoryCannotBeFound": NoValues
  "worktreeGroups.agentIsStillOpen": NoValues
  "worktreeGroups.uncommittedFiles": { value1: unknown }
  "worktreeGroups.hasCommitsThatExistOnlyHere": NoValues
  "worktreeGroups.readOnlyPlanningCheckout": NoValues
  "worktreeGroups.sameTree": { commit: unknown; into: unknown }
  "worktreeGroups.commitsNotMergedInto": { count: number | string; into: unknown }
  "worktreeGroups.mergedInto": { into: unknown }
  "InboxIssueDetail.view": NoValues
  "InboxIssueDetail.original": NoValues
  "InboxIssueDetail.previous": NoValues
  "InboxIssueDetail.next": NoValues
  "InboxIssueDetail.close": NoValues
  "InboxIssueDetail.content": NoValues
  "InboxIssueDetail.description": NoValues
  "InboxIssueDetail.comments": NoValues
  "InboxIssueDetail.priority": { priority: unknown }
  "InboxIssueDetail.loading": NoValues
  "InboxIssueDetail.loadingImages": NoValues
  "InboxIssueDetail.images": NoValues
  "InboxIssueDetail.imagesFailed": { reason: unknown }
  "InboxIssueDetail.retry": NoValues
  "InboxIssueDetail.refresh": NoValues
  "InboxIssueDetail.moreComments": NoValues
  "InboxIssueDetail.footerHint": NoValues
  "AppUpdate.available": { version: unknown }
  "AppUpdate.installAndRestart": NoValues
  "AppUpdate.installDownloaded": NoValues
  "AppUpdate.downloadInstaller": NoValues
  "AppUpdate.releasePage": NoValues
  "AppUpdate.skipVersion": NoValues
  "AppUpdate.downloading": { percent: unknown }
  "AppUpdate.installing": NoValues
  "AppUpdate.restartNote": NoValues
  "AppUpdate.manualMac": NoValues
  "AppUpdate.manualWindows": NoValues
  "AppUpdate.failed": { reason: unknown }
  "AppUpdate.retry": NoValues
  "AppUpdate.errorDownload": NoValues
  "AppUpdate.errorNetwork": NoValues
  "AppUpdate.errorRateLimited": NoValues
  "AppUpdate.errorIncomplete": NoValues
  "AppUpdate.errorDigest": NoValues
  "AppUpdate.errorBadInstaller": NoValues
  "AppUpdate.updates": NoValues
  "AppUpdate.checkNow": NoValues
  "AppUpdate.checking": NoValues
  "AppUpdate.upToDate": NoValues
  "AppUpdate.checkFailed": { reason: unknown }
  "AppUpdate.lastChecked": { time: unknown }
  "AppUpdate.skipped": { version: unknown }
  "AppUpdate.unskip": NoValues
  "AppUpdate.automatic": NoValues
  "AppUpdate.automaticDescription": NoValues
  "AppUpdate.installOnNextLaunch": NoValues
  "AppUpdate.automaticSaveFailed": NoValues
  "AppUpdate.prerelease": NoValues
  "AppUpdate.prereleaseDescription": NoValues
  "AppUpdate.updatesDescription": NoValues
  "AppUpdate.restartNoteWindows": NoValues
  "AppUpdate.errorBackendUnresponsive": NoValues
  "AppUpdate.stopAndInstall": NoValues
  "AppUpdate.blockerTask": { title: unknown }
  "AppUpdate.coreUnresponsive": NoValues
  "AppUpdate.daemonUnresponsive": NoValues
  "AppUpdate.blockerClosed": { label: unknown }
  "AppUpdate.blockerTerminal": { title: unknown }
  "AppUpdate.blockerConversation": { title: unknown }
  "AppUpdate.blockerAgent": { agent: unknown }
  "AppUpdate.blockerUnknown": NoValues
  "AppUpdate.open": NoValues
  "AppUpdate.closeTerminal": NoValues
  "AppUpdate.sessionsInTheWay": NoValues
  "AppUpdate.errorAgentsRunning": NoValues
  "ModelProviderSettings.plan": NoValues
  "ModelProviderSettings.custom": NoValues
  "ModelProviderSettings.cliProxyHint": NoValues
  "ModelProviderSettings.cliProxyNote": NoValues
  "ModelProviderSettings.customHint": NoValues
  "ModelProviderSettings.verified": NoValues
  "ModelProviderSettings.unverified": NoValues
  "ModelProviderSettings.unverifiedHint": NoValues
  "ModelProviderSettings.newApiMonitor": NoValues
  "ModelProviderSettings.newApiThreshold": NoValues
  "ModelProviderSettings.refreshQuota": NoValues
  "ModelProviderSettings.refreshingQuota": NoValues
  "ModelProviderSettings.refreshQuotaTitle": NoValues
  "ModelProviderSettings.refreshQuotaAria": { value1: unknown }
  "ModelProviderSettings.refreshingQuotaAria": { value1: unknown }
  "ModelProviderSettings.keyHint": NoValues
  "ModelProviderSettings.smallJobs": NoValues
  "ModelProviderSettings.smallJobsProvider": NoValues
  "ModelProviderSettings.smallJobsAccount": NoValues
  "ModelProviderSettings.smallJobsOff": NoValues
  "ModelProviderSettings.smallJobsHint": NoValues
  "ModelProviderSettings.headers": NoValues
  "ModelProviderSettings.headersHint": NoValues
  "ModelProviderSettings.headersInvalid": { count: number; value1: unknown }
  "ModelProviderSettings.keyAgain": NoValues
  "ModelProviderSettings.getKey": NoValues
  "ModelProviderSettings.changePlan": NoValues
  "ModelProviderSettings.hidePlans": NoValues
  "ModelProviderSettings.advanced": NoValues
  "ModelProviderSettings.showMoreModels": { count: unknown }
  "ModelProviderSettings.showFewerModels": NoValues
  "ModelProviderSettings.models": NoValues
  "ModelProviderSettings.modelsHint": NoValues
  "ModelProviderSettings.modelId": NoValues
  "ModelProviderSettings.modelLabel": NoValues
  "ModelProviderSettings.efforts": NoValues
  "ModelProviderSettings.fastHint": NoValues
  "ModelProviderSettings.images": NoValues
  "ModelProviderSettings.newModel": NoValues
  "ModelProviderSettings.addModel": NoValues
  "ModelProviderSettings.removeModel": NoValues
  "ModelProviderSettings.pasteModels": NoValues
  "ModelProviderSettings.pasteHint": NoValues
  "ModelProviderSettings.pasteAdd": NoValues
  "ModelProviderSettings.rowsInvalid": NoValues
  "ModelProviderSettings.modelsFollowPreset": NoValues
  "ModelProviderSettings.restorePresetModels": NoValues
  "ModelProviderSettings.fetchModels": NoValues
  "ModelProviderSettings.fetchingModels": NoValues
  "ModelProviderSettings.fetchModelsNeeds": NoValues
  "ModelProviderSettings.listedSearch": NoValues
  "ModelProviderSettings.listedEmpty": NoValues
  "ModelProviderSettings.listedContext": { value1: unknown }
  "ModelProviderSettings.listedCount": { value1: unknown }
  "ModelProviderSettings.listedTake": { value1: unknown }
  "ModelProviderSettings.tooManyModels": { value1: unknown }
  "ModelProviderSettings.limitContext": NoValues
  "ModelProviderSettings.limitOutput": NoValues
  "ModelProviderSettings.defaultModel": NoValues
  "ModelProviderSettings.smallModel": NoValues
  "ModelProviderSettings.smallModelHint": NoValues
  "ModelProviderSettings.agents": NoValues
  "ModelProviderSettings.agentsNeed": { value1: unknown }
  "ModelProviderSettings.agentAddress": { value1: unknown; value2: unknown }
  "ModelProviderSettings.or": NoValues
  "ModelProviderSettings.agentsOther": { count: unknown }
  "ModelProviderSettings.agentsUnservable": { value1: unknown }
  "ModelProviderSettings.addresses": NoValues
  "ModelProviderSettings.anthropicUrl": NoValues
  "ModelProviderSettings.anthropicUrlHint": NoValues
  "ModelProviderSettings.keyHeader": NoValues
  "ModelProviderSettings.responsesUrl": NoValues
  "ModelProviderSettings.geminiUrl": NoValues
  "ModelProviderSettings.geminiUrlHint": NoValues
  "ModelProviderSettings.geminiProxy": NoValues
  "ModelProviderSettings.geminiProxyFollow": NoValues
  "ModelProviderSettings.geminiProxyDirect": NoValues
  "ModelProviderSettings.geminiProxyHint": NoValues
  "ModelProviderSettings.antigravityModelHint": { value1: unknown }
  "ModelProviderSettings.chatUrl": NoValues
  "ModelProviderSettings.openaiUrlHint": NoValues
  "ModelProviderSettings.badUrl": NoValues
  "ModelProviderSettings.testing": NoValues
  "ModelProviderSettings.noResponse": NoValues
  "ModelProviderSettings.probeFailedHint": NoValues
  "ModelProviderSettings.summary": { value1: unknown; value2: unknown }
  "ModelProviderSettings.noKey": NoValues
  "ModelProviderSettings.added": NoValues
  "ModelProviderSettings.statusUntested": NoValues
  "ModelProviderSettings.statusTesting": NoValues
  "ModelProviderSettings.statusOk": NoValues
  "ModelProviderSettings.statusOkLatency": { ms: unknown }
  "ModelProviderSettings.statusFailed": NoValues
  "ModelProviderSettings.statusPartFailed": { failed: unknown; total: unknown }
  "ModelProviderSettings.agentCount": { count: unknown }
  "ModelProviderSettings.retest": NoValues
  "ModelProviderSettings.addKey": NoValues
  "ModelProviderSettings.editProvider": { name: unknown }
  "ModelProviderSettings.providerDetails": { name: unknown }
  "ModelProviderSettings.remove": NoValues
  "ModelProviderSettings.console": NoValues
  "ModelProviderSettings.removeWarning": NoValues
  "ModelProviderSettings.intro": NoValues
  "ModelProviderSettings.add": NoValues
  "CcSwitchImport.notFound": NoValues
  "CcSwitchImport.readFailed": NoValues
  "CcSwitchImport.expired": NoValues
  "CcSwitchImport.invalidSelection": NoValues
  "CcSwitchImport.title": NoValues
  "CcSwitchImport.entryHint": NoValues
  "CcSwitchImport.back": NoValues
  "CcSwitchImport.hint": NoValues
  "CcSwitchImport.directory": NoValues
  "CcSwitchImport.locationHint": NoValues
  "CcSwitchImport.read": NoValues
  "CcSwitchImport.busy.reading": NoValues
  "CcSwitchImport.busy.importing": NoValues
  "CcSwitchImport.failed": NoValues
  "CcSwitchImport.empty": NoValues
  "CcSwitchImport.fetchModels": NoValues
  "CcSwitchImport.selected": { count: unknown }
  "CcSwitchImport.import": NoValues
  "CcSwitchImport.imported": NoValues
  "CcSwitchImport.summary": { imported: unknown; skipped: unknown; failed: unknown }
  "CcSwitchImport.issue.unsupported": NoValues
  "CcSwitchImport.issue.managed-account": NoValues
  "CcSwitchImport.issue.missing-key": NoValues
  "CcSwitchImport.issue.missing-endpoint": NoValues
  "CcSwitchImport.issue.invalid-config": NoValues
  "CcSwitchImport.issue.duplicate": NoValues
  "CcSwitchImport.issue.models-unavailable": NoValues
  "CcSwitchImport.issue.save-failed": NoValues
  "RouteBadge.onProvider": { value1: unknown }
  "RouteBadge.ownAccount": { value2: unknown; value1: unknown }
  "RouteBadge.ownAccountShort": NoValues
  "RouteBadge.unavailable": { value1: unknown }
  "RouteBadge.removedProvider": NoValues
  "AgentAccounts.title": NoValues
  "AgentAccounts.onServer": NoValues
  "AgentAccounts.description": NoValues
  "AgentAccounts.intro": NoValues
  "AgentAccounts.own": NoValues
  "AgentAccounts.unnamed": { value1: unknown }
  "AgentAccounts.active": NoValues
  "AgentAccounts.makeActive": NoValues
  "AgentAccounts.signIn": NoValues
  "AgentAccounts.startingSignIn": NoValues
  "AgentAccounts.signInTerminal": NoValues
  "AgentAccounts.signInAgain": NoValues
  "AgentAccounts.add": { value1: unknown }
  "AgentAccounts.namePlaceholder": NoValues
  "AgentAccounts.addAndSignIn": NoValues
  "AgentAccounts.signInHint": NoValues
  "AgentAccounts.rename": NoValues
  "AgentAccounts.removeWarning": NoValues
  "AgentAccounts.autoSwitch": NoValues
  "AgentAccounts.autoSwitchDescription": NoValues
  "AgentAccounts.manage": NoValues
  "AgentAccounts.switchTo": { value1: unknown }
  "AgentAccounts.noUsage": NoValues
  "AgentAccounts.spent": NoValues
  "AgentAccounts.switchedTo": { value1: unknown }
  "AgentAccounts.switchingTo": { value1: unknown }
  "AgentAccounts.apiKey": NoValues
  "AgentAccounts.edition": NoValues
  "AgentAccounts.site": NoValues
  "AgentAccounts.openSignInLink": NoValues
  "AgentAccounts.copySignInLink": NoValues
  "AgentAccounts.signInLinkCopied": NoValues
  "AgentAccounts.freshBrowserHint": { value1: unknown }
  "AgentAccounts.duplicate": { value1: unknown; value2: unknown }
  "AgentAccounts.addKey": NoValues
  "AgentAccounts.addWithKey": NoValues
  "AgentAccounts.changeKey": NoValues
  "AgentAccounts.creditsToken": NoValues
  "AgentAccounts.creditsUserId": NoValues
  "AgentAccounts.creditsGive": NoValues
  "AgentAccounts.creditsChange": NoValues
  "AgentAccounts.creditsRemove": NoValues
  "AgentAccounts.creditsHint": NoValues
  "AgentAccounts.creditsCheckin": NoValues
  "AgentAccounts.creditsCheckinHint": NoValues
  "AgentAccounts.checkinStatus": NoValues
  "AgentAccounts.checkinReading": NoValues
  "AgentAccounts.checkinCheckedIn": NoValues
  "AgentAccounts.checkinAvailable": NoValues
  "AgentAccounts.checkinStreak": { value1: unknown }
  "AgentAccounts.checkinNotEligible": NoValues
  "AgentAccounts.checkinEnded": NoValues
  "AgentAccounts.checkinUnsupported": NoValues
  "AgentAccounts.checkinMissing": NoValues
  "AgentAccounts.checkinAuthExpired": NoValues
  "AgentAccounts.checkinFailed": NoValues
  "AgentAccounts.checkinClaimFailed": NoValues
  "AgentAccounts.checkinClaimExpired": NoValues
  "AgentAccounts.checkinServiceCode": { value1: unknown }
  "AgentAccounts.checkinErrorDetails": { value1: unknown; value2: unknown }
  "AgentAccounts.checkinClaim": NoValues
  "AgentAccounts.checkinClaiming": NoValues
  "AgentAccounts.checkinRetry": NoValues
  "AgentAccounts.checkinSucceeded": NoValues
  "AgentAccounts.checkinSucceededCredit": { value1: unknown }
  "AgentAccounts.checkinAlready": NoValues
  "AgentAccounts.checkinDeviceMissing": NoValues
  "AgentAccounts.checkinDeviceUsed": NoValues
  "AgentAccounts.checkinSignInMissing": NoValues
  "AgentAccounts.checkinSignInExpired": NoValues
  "AgentAccounts.checkinSignInClaimExpired": NoValues
  "AgentAccounts.browserSignIn": NoValues
  "AgentAccounts.browserSignInAgain": NoValues
  "AgentAccounts.browserOpen": NoValues
  "AgentAccounts.browserCopy": NoValues
  "AgentAccounts.browserWaiting": NoValues
  "AgentAccounts.browserDone": NoValues
  "AgentAccounts.browserFailed": { value1: unknown }
  "AgentAccounts.loginEnded": NoValues
  "AgentAccounts.loginRenewFailed": { value1: unknown }
  "AgentAccounts.browserClose": NoValues
  "AgentAccounts.browserNote": NoValues
  "AgentAccounts.browserNoteCli": { value1: unknown }
  "AgentAccounts.creditsFromBrowser": NoValues
  "AgentAccounts.creditsNone": NoValues
  "AgentAccounts.creditsNoneCheckin": NoValues
  "AgentAccounts.wallet": NoValues
  "AgentAccounts.walletUnlimited": NoValues
  "AgentAccounts.walletNone": NoValues
  "AgentAccounts.walletUnknown": NoValues
  "AgentAccounts.subscription": NoValues
  "AgentAccounts.subscriptionActive": NoValues
  "AgentAccounts.subscriptionUnlimited": NoValues
  "AgentAccounts.subscriptionNone": NoValues
  "AgentAccounts.subscriptionRemaining": { value1: unknown }
  "AgentAccounts.subscriptionEnds": { value1: unknown }
  "AgentAccounts.keyAccount": { value1: unknown }
  "AgentAccounts.onAccount": { value1: unknown }
  "WorkbuddyPlugins.title": NoValues
  "WorkbuddyPlugins.intro": NoValues
  "WorkbuddyPlugins.warning": NoValues
  "WorkbuddyPlugins.load": NoValues
  "WorkbuddyPlugins.loading": NoValues
  "WorkbuddyPlugins.search": NoValues
  "WorkbuddyPlugins.installedOnly": NoValues
  "WorkbuddyPlugins.install": NoValues
  "WorkbuddyPlugins.uninstall": NoValues
  "WorkbuddyPlugins.by": { value1: unknown }
  "WorkbuddyPlugins.unknownAuthor": NoValues
  "WorkbuddyPlugins.none": NoValues
  "WorkbuddyPlugins.failed": NoValues
  "WorkbuddyPlugins.confirm": { value1: unknown; value2: unknown }
  "WorkbuddyPlugins.confirmUnknownAuthor": { value1: unknown }
  "AccountPicker.label": NoValues
  "AccountPicker.followActive": NoValues
  "AccountPicker.followActiveDescription": { value1: unknown }
  "AccountPicker.restarts": NoValues
  "GitPage.amend": NoValues
  "GitPage.amendExplained": NoValues
  "GitPage.amendPushed": { upstream: unknown }
  "GitPage.cherryPick": NoValues
  "GitPage.revertCommit": NoValues
  "GitPage.pickUnfinished": NoValues
  "GitPage.revertUnfinished": NoValues
  "GitPage.finishPick": NoValues
  "GitPage.finishRevert": NoValues
  "GitPage.abortPick": NoValues
  "GitPage.abortRevert": NoValues
  "GitPage.abortPickTitle": NoValues
  "GitPage.abortRevertTitle": NoValues
  "GitPage.abortPickExplained": NoValues
  "GitPage.abortRevertExplained": NoValues
  "GitPage.close": NoValues
  "GitPage.project": NoValues
  "GitPage.workspace": NoValues
  "GitPage.openProject": NoValues
  "GitPage.refresh": NoValues
  "GitPage.missing": NoValues
  "GitPage.readOnly": NoValues
  "GitPage.locked": NoValues
  "GitPage.unsupported": NoValues
  "GitPage.emptyTitle": NoValues
  "GitPage.emptyDescription": NoValues
  "GitPage.recentBranches": NoValues
  "GitPage.tags": NoValues
  "GitPage.searchRefs": NoValues
  "GitPage.viewOptions": NoValues
  "GitPage.expandAll": NoValues
  "GitPage.collapseAll": NoValues
  "GitPage.searchAutoExpands": NoValues
  "GitPage.dismissResult": NoValues
  "GitPage.groupByDirectory": NoValues
  "GitPage.showRecent": NoValues
  "GitPage.showTags": NoValues
  "GitPage.rebaseOnto": { branch: unknown }
  "GitPage.rebaseConfirm": { current: unknown; target: unknown }
  "GitPage.checkoutTag": NoValues
  "GitPage.copyTag": NoValues
  "GitPage.detachTag": { tag: unknown }
  "GitPage.openInGit": NoValues
  "GitPage.planningReadOnly": NoValues
  "GitPage.taskBound": NoValues
  "GitPage.resizeBranches": NoValues
  "GitPage.resizeDetails": NoValues
  "GitPage.protected": NoValues
  "GitPage.operationInProgress": NoValues
  "GitPage.readOnlyReason": NoValues
  "GitPage.keepTaskBranch": NoValues
  "GitPage.branchChanged": NoValues
  "GitPage.commitColumn": NoValues
  "GitPage.authorColumn": NoValues
  "GitPage.dateColumn": NoValues
  "GitPage.workspaceGone": NoValues
  "GitPage.newBranchFromTag": NoValues
  "GitPush.force": NoValues
  "GitPush.forceExplained": { target: unknown }
  "GitPush.pushTo": { name: unknown }
  "GitPush.remote": NoValues
  "GitPush.target": NoValues
  "GitPush.otherName": { name: unknown; upstream: unknown }
  "GitPush.otherNameNoUpstream": { name: unknown }
  "GitPush.newAndUpstream": NoValues
  "GitPush.new": NoValues
  "GitPush.commits": { count: number | string }
  "GitPush.loading": NoValues
  "GitPush.nothing": NoValues
  "GitPush.more": { count: unknown }
  "GitPush.keepsUpstream": { upstream: unknown }
  "GitPush.setsUpstream": NoValues
  "GitPush.createsUpstream": { name: unknown }
  "GitPush.creates": { name: unknown }
  "GitPush.rememberedMerge": NoValues
  "GitPush.rememberedRebase": NoValues
  "GitPush.askEachTime": NoValues
  "GitPush.rejectedTitle": NoValues
  "GitPush.rejectedExplained": { target: unknown }
  "GitPush.rememberChoice": NoValues
  "GitPush.mergeAndPush": NoValues
  "GitPush.rebaseAndPush": NoValues
  "GitPush.pushed": { target: unknown }
  "GitPush.updateStopped": NoValues
  "GitHandoff.failedTitle": NoValues
  "GitHandoff.conflictTitle": NoValues
  "GitHandoff.conflictBody": { operation: unknown; count: number | string }
  "GitHandoff.handOff": NoValues
  "GitHandoff.handOffHint": NoValues
  "GitHandoff.handOffFailureHint": NoValues
  "GitHandoff.failureIntro": { operation: unknown }
  "GitHandoff.conflictIntro": { operation: unknown }
  "GitHandoff.directory": NoValues
  "GitHandoff.branch": NoValues
  "GitHandoff.operation": NoValues
  "GitHandoff.output": NoValues
  "GitHandoff.conflictedFiles": NoValues
  "GitHandoff.cut": NoValues
  "GitHandoff.failureAsk": NoValues
  "GitHandoff.conflictAsk": NoValues
  "ConfigTransfer.exportTitle": NoValues
  "ConfigTransfer.exportHint": NoValues
  "ConfigTransfer.categoryAgents": NoValues
  "ConfigTransfer.categorySquads": NoValues
  "ConfigTransfer.categoryDiscussionPresets": NoValues
  "ConfigTransfer.categoryChatCommands": NoValues
  "ConfigTransfer.categoryModelProviders": NoValues
  "ConfigTransfer.categoryMcpServers": NoValues
  "ConfigTransfer.exportAction": NoValues
  "ConfigTransfer.exporting": NoValues
  "ConfigTransfer.exported": NoValues
  "ConfigTransfer.importTitle": NoValues
  "ConfigTransfer.importHint": NoValues
  "ConfigTransfer.chooseFile": NoValues
  "ConfigTransfer.reading": NoValues
  "ConfigTransfer.tooLarge": NoValues
  "ConfigTransfer.previewSummary": { create: unknown; update: unknown; conflict: unknown }
  "ConfigTransfer.previewSkip": { skip: unknown }
  "ConfigTransfer.noItems": NoValues
  "ConfigTransfer.actionCreate": NoValues
  "ConfigTransfer.actionUpdate": NoValues
  "ConfigTransfer.actionConflict": NoValues
  "ConfigTransfer.actionSkip": NoValues
  "ConfigTransfer.skipConflictKept": NoValues
  "ConfigTransfer.skipPathMissing": NoValues
  "ConfigTransfer.skipOther": NoValues
  "ConfigTransfer.keepLocal": NoValues
  "ConfigTransfer.overwrite": NoValues
  "ConfigTransfer.pathsTitle": NoValues
  "ConfigTransfer.pathKnown": NoValues
  "ConfigTransfer.pathUnknown": NoValues
  "ConfigTransfer.pathPlaceholder": NoValues
  "ConfigTransfer.readFailed": NoValues
  "ConfigTransfer.refreshPreview": NoValues
  "ConfigTransfer.refreshPathHint": NoValues
  "ConfigTransfer.chooseFolder": NoValues
  "ConfigTransfer.confirmImport": NoValues
  "ConfigTransfer.importing": NoValues
  "ConfigTransfer.importSummary": { imported: unknown; skipped: unknown; failed: unknown }
  "ConfigTransfer.cancel": NoValues
  "ConfigTransfer.close": NoValues
  "SessionImportSettings.note": NoValues
  "SessionImportSettings.desktop": NoValues
  "SessionImportSettings.cli": NoValues
  "SessionImportSettings.handoff": NoValues
  "SessionImportSettings.handoffHint": NoValues
  "SessionImportSettings.agentFilter": NoValues
  "SessionImportSettings.allAgents": NoValues
  "SessionImportSettings.search": NoValues
  "SessionImportSettings.hideImported": NoValues
  "SessionImportSettings.rescan": NoValues
  "SessionImportSettings.expandAll": NoValues
  "SessionImportSettings.collapseAll": NoValues
  "SessionImportSettings.summary": { folders: number | string; count: number | string }
  "SessionImportSettings.sessionCount": { count: number | string }
  "SessionImportSettings.selectedCount": { count: unknown }
  "SessionImportSettings.hiddenSelected": { count: unknown }
  "SessionImportSettings.clearSelection": NoValues
  "SessionImportSettings.scanning": NoValues
  "SessionImportSettings.none": NoValues
  "SessionImportSettings.noneMatch": NoValues
  "SessionImportSettings.selectFolder": { value1: unknown }
  "SessionImportSettings.select": { value1: unknown }
  "SessionImportSettings.missingFolder": NoValues
  "SessionImportSettings.statusImported": NoValues
  "SessionImportSettings.statusUpdated": NoValues
  "SessionImportSettings.open": NoValues
  "SessionImportSettings.importing": NoValues
  "SessionImportSettings.importSelected": { count: unknown }
  "SessionImportSettings.imported": { count: number | string }
  "UsageRings.tokenMix": NoValues
  "UsageRings.requests": { count: number | string }
  "UsageRings.total": NoValues
  "UsageRings.cacheRead": NoValues
  "UsageRings.cacheWrite": NoValues
  "UsageRings.uncachedInput": NoValues
  "UsageRings.output": NoValues
  "UsageRings.outputDetail": { tokens: unknown }
  "UsageRings.byAgent": NoValues
  "UsageRings.pickToNarrow": NoValues
  "UsageRings.cost": NoValues
  "UsageDays.title": { range: number | string }
  "UsageDays.dayTooltip": { day: unknown; tokens: unknown; cost: unknown }
  "UsageDays.pricedCost": NoValues
  "UsageTables.byTokens": NoValues
  "UsageTables.requests": NoValues
  "UsageTables.allModels": { count: unknown }
  "UsageTables.fewerModels": NoValues
  "FilesPanel.files": NoValues
  "FilesPanel.hideFiles": NoValues
  "FilesPanel.whichFolders": NoValues
  "FilesPanel.followsWhatYouLookAt": NoValues
  "FilesPanel.pickAProject": NoValues
  "FilesPanel.pickAProjectAbove": NoValues
  "FilesPanel.openAConversationWithAProject": NoValues
  "FilesPanel.updateCoreToBrowseProjects": NoValues
  "FilesPanel.goToFile": NoValues
  "ConfirmDialog.back": NoValues
  "ConfirmDialog.discardAndClose": NoValues
  "ConfirmDialog.discardAndReload": NoValues
  "ConfirmDialog.stopAndHandOff": NoValues
  "ConfirmDialog.startAnyway": NoValues
  "ConfirmDialog.clearAndRestart": NoValues
  "ConfirmDialog.removeMember": NoValues
  "ClaudeAutoCompactSettings.runtime": NoValues
  "ClaudeAutoCompactSettings.window": NoValues
  "ClaudeAutoCompactSettings.description": NoValues
  "WorktreeCleanSettings.cleanUpUnusedWorktrees": NoValues
  "WorktreeCleanSettings.description": NoValues
  "WorktreeCleanSettings.after": NoValues
  "WorktreeCleanSettings.days": { each: number | string }
  "WorktreeRootSettings.label": NoValues
  "WorktreeRootSettings.description": NoValues
  "WorktreeRootSettings.default": NoValues
  "WorktreeRootSettings.defaultSuffix": NoValues
  "WorktreeRootSettings.choose": NoValues
  "WorktreeRootSettings.reset": NoValues
  "PullRequest.create": NoValues
  "PullRequest.createMr": NoValues
  "PullRequest.view": NoValues
  "PullRequest.viewNumber": { number: unknown }
  "PullRequest.viewMr": NoValues
  "PullRequest.viewNumberMr": { number: unknown }
  "PullRequest.refresh": NoValues
  "PullRequest.refreshMr": NoValues
  "PullRequest.unlinkItem": { value1: unknown; value2: unknown }
  "PullRequest.unlinkNote": NoValues
  "PullRequest.unavailable": NoValues
  "PullRequest.state.draft": NoValues
  "PullRequest.state.open": NoValues
  "PullRequest.state.merged": NoValues
  "PullRequest.state.closed": NoValues
  "PullRequest.checks.success": NoValues
  "PullRequest.checks.failure": NoValues
  "PullRequest.checks.running": NoValues
  "PullRequest.checking": NoValues
  "PullRequest.base": NoValues
  "PullRequest.loadingBranches": NoValues
  "PullRequest.branchesFailed": NoValues
  "PullRequest.refreshBranches": NoValues
  "PullRequest.titleField": NoValues
  "PullRequest.body": NoValues
  "PullRequest.drafting": NoValues
  "PullRequest.draftFailed": NoValues
  "PullRequest.draftedBy": { model: unknown }
  "PullRequest.willPush": NoValues
  "PullRequest.draftPr": NoValues
  "PullRequest.creating": NoValues
  "PullRequest.blocker.notGithub": NoValues
  "PullRequest.blocker.notHosted": NoValues
  "PullRequest.blocker.detachedHead": NoValues
  "PullRequest.blocker.auth": NoValues
  "PullRequest.blocker.notHostedCnb": NoValues
  "PullRequest.blocker.authCnb": NoValues
  "PullRequest.draftUnsupportedCnb": NoValues
  "PullRequest.mergeOnCnb": NoValues
  "PullRequest.blocker.authGitlab": NoValues
  "PullRequest.blocker.existingMr": NoValues
  "PullRequest.blocker.headIsDefault": NoValues
  "PullRequest.blocker.existingPr": NoValues
  "PullRequest.blocker.dirty": NoValues
  "PullRequest.blocker.noCommits": NoValues
  "PullRequest.blocker.baseMissing": { base: unknown; fallback: unknown }
  "PullRequest.blocker.baseMissingShort": NoValues
  "PullRequest.problem.authFailed": NoValues
  "PullRequest.problem.forbidden": NoValues
  "PullRequest.problem.notFound": NoValues
  "PullRequest.problem.rateLimited": NoValues
  "PullRequest.problem.requestFailed": NoValues
  "PullRequest.problem.authFailedCnb": NoValues
  "PullRequest.problem.forbiddenCnb": NoValues
  "PullRequest.problem.notFoundCnb": NoValues
  "PullRequest.problem.rateLimitedCnb": NoValues
  "PullRequest.problem.requestFailedCnb": NoValues
  "PullRequest.problem.authFailedGitlab": NoValues
  "PullRequest.problem.forbiddenGitlab": NoValues
  "PullRequest.problem.notFoundGitlab": NoValues
  "PullRequest.problem.rateLimitedGitlab": NoValues
  "PullRequest.problem.requestFailedGitlab": NoValues
  "PullRequest.tab": NoValues
  "PullRequest.tabMr": NoValues
  "PullRequest.none": NoValues
  "PullRequest.mergeable.conflicting": { base: unknown }
  "PullRequest.mergeable.mergeable": NoValues
  "PullRequest.refreshing": NoValues
  "PullRequest.fetchedAt": { time: unknown }
  "PullRequest.refreshNow": NoValues
  "PullRequest.checksHeading": NoValues
  "PullRequest.noChecks": NoValues
  "PullRequest.checks.failedOne": NoValues
  "PullRequest.handoffChecks": NoValues
  "PullRequest.handoffChecksCount": { count: unknown }
  "PullRequest.unpushed": { count: number | string }
  "PullRequest.unpushedMr": { count: number | string }
  "PullRequest.push": NoValues
  "PullRequest.pushing": NoValues
  "PullRequest.reviewsHeading": NoValues
  "PullRequest.noReviews": NoValues
  "PullRequest.handoffReviews": NoValues
  "PullRequest.handoffReviewsCount": { count: unknown }
  "PullRequest.reviewer": NoValues
  "PullRequest.review.approved": NoValues
  "PullRequest.review.changesRequested": NoValues
  "PullRequest.review.commented": NoValues
  "PullRequest.notice.checksFailed": { number: unknown }
  "PullRequest.notice.changesRequested": { author: unknown; number: unknown }
  "PullRequest.notice.merged": { number: unknown }
  "PullRequest.notice.checksFailedMr": { number: unknown }
  "PullRequest.notice.changesRequestedMr": { author: unknown; number: unknown }
  "PullRequest.notice.mergedMr": { number: unknown }
  "PullRequest.mergedHint": NoValues
  "PullRequest.mergedHintMr": NoValues
  "PullRequest.worktreeMerged": { number: unknown }
  "PullRequest.autoAccept": NoValues
  "PullRequest.autoAcceptDescription": NoValues
  "PullRequest.merge": NoValues
  "PullRequest.merging": NoValues
  "PullRequest.mergeMethodLabel": NoValues
  "PullRequest.mergeMethod.squash": NoValues
  "PullRequest.mergeMethod.merge": NoValues
  "PullRequest.mergeMethod.rebase": NoValues
  "PullRequest.mergeConfirm": { number: unknown; base: unknown; method: unknown }
  "PullRequest.mergeConfirmMr": { number: unknown; base: unknown; method: unknown }
  "PullRequest.cutLooseOpen": NoValues
  "TaskChannelSource.original": { platform: unknown }
  "TaskChannelSource.metadata": { asker: unknown; place: unknown; message: unknown }
  "TaskChannelSource.open": NoValues
  "TaskChannelSource.reports": NoValues
  "TaskChannelSource.stage.start": NoValues
  "TaskChannelSource.stage.rework": NoValues
  "TaskChannelSource.stage.review": NoValues
  "TaskChannelSource.stage.done": NoValues
  "TaskChannelSource.stage.closed": NoValues
  "TaskChannelSource.stage.abandoned": NoValues
  "TaskChannelSource.state.pending": NoValues
  "TaskChannelSource.state.queued": NoValues
  "TaskChannelSource.state.sent": NoValues
  "TaskChannelSource.state.skipped": NoValues
  "TaskChannelSource.state.failed": NoValues
  "TaskChannelSource.reasonChannelRemoved": NoValues
  "TaskChannelSource.reasonChannelOff": NoValues
  "TaskChannelSource.reasonReportsOff": NoValues
  "TaskChannelSource.reasonTenantChanged": NoValues
  "TaskChannelSource.reasonTaskGone": NoValues
  "TaskChannelSource.reasonDeliveryUnconfirmed": NoValues
  "TaskChannelSource.reasonPlatformRefused": NoValues
  "TaskChannelSource.reasonComposeFailed": NoValues
  "TaskChannelSource.reasonCardsOff": NoValues
  "TaskChannelSource.reasonNothingToPost": NoValues
  "TaskChannelSource.stage.created": NoValues
  "TaskChannelSource.sentBack": { author: unknown; reason: unknown }
  "TaskChannelSource.continue": NoValues
  "TaskChannelSource.feedback": NoValues
  "TaskChannelSource.feedbackWaiting": { at: unknown; author: unknown; reason: unknown }
  "TaskChannelSource.feedbackUsed": { at: unknown; author: unknown; reason: unknown }
  "ConversationSettings.general": NoValues
  "ConversationSettings.archived": NoValues
  "ConversationSettings.isolation": NoValues
  "ConversationSettings.isolationDescription": NoValues
  "ConversationSettings.geminiIsolationCredentials": NoValues
  "ConversationSettings.hermesIsolationCredentials": NoValues
  "ConversationSettings.opencodeIsolationCredentials": NoValues
  "ArchivedConversationSettings.title": NoValues
  "ArchivedConversationSettings.none": NoValues
  "ArchivedConversationSettings.noneMatch": NoValues
  "ArchivedConversationSettings.search": NoValues
  "ArchivedConversationSettings.selectAll": NoValues
  "ArchivedConversationSettings.selectProject": { value1: unknown }
  "ArchivedConversationSettings.summary": { projects: number | string; count: number | string }
  "ArchivedConversationSettings.count": { count: number | string }
  "ArchivedConversationSettings.noProject": NoValues
  "ArchivedConversationSettings.archivedAt": NoValues
  "ArchivedConversationSettings.deleteSelected": { count: unknown }
  "ArchivedConversationSettings.deleting": NoValues
  "ServerFolder.title": NoValues
  "ServerFolder.titleFile": NoValues
  "ServerFolder.up": NoValues
  "ServerFolder.home": NoValues
  "ServerFolder.path": NoValues
  "ServerFolder.loading": NoValues
  "ServerFolder.empty": NoValues
  "ServerFolder.unreadable": { detail: unknown }
  "ServerFolder.truncated": NoValues
  "ServerFolder.hidden": NoValues
  "ServerFolder.choose": NoValues
  "ServerFolder.chooseFile": NoValues
  "SshConnection.title": { host: unknown }
  "SshConnection.probe": NoValues
  "SshConnection.node": NoValues
  "SshConnection.managedNode": NoValues
  "SshConnection.localNode": NoValues
  "SshConnection.sendNode": NoValues
  "SshConnection.backend": NoValues
  "SshConnection.install": NoValues
  "SshConnection.core": NoValues
  "SshConnection.tunnel": NoValues
  "SshConnection.connect": NoValues
  "SshConnection.reconnecting": NoValues
  "SshConnection.failed": NoValues
  "SshConnection.fellBack": NoValues
  "SshConnection.localTasks": NoValues
  "SshConnection.elapsed": { seconds: unknown }
  "BackendLocation.title": NoValues
  "BackendLocation.description": NoValues
  "BackendLocation.choose": NoValues
  "BackendLocation.manageServers": NoValues
  "BackendLocation.chooseDescription": NoValues
  "BackendLocation.local": NoValues
  "BackendLocation.localDescription": NoValues
  "BackendLocation.wsl": { distro: unknown }
  "BackendLocation.distroDefault": NoValues
  "BackendLocation.distroWsl1": NoValues
  "BackendLocation.distroMissing": NoValues
  "BackendLocation.running": NoValues
  "BackendLocation.fellBack": { distro: unknown }
  "BackendLocation.unlisted": NoValues
  "BackendLocation.noDistros": NoValues
  "BackendLocation.recheck": NoValues
  "BackendLocation.rechecking": NoValues
  "BackendLocation.confirmLocal": NoValues
  "BackendLocation.confirmWsl": { distro: unknown }
  "BackendLocation.doNotAskAgain": NoValues
  "BackendLocation.confirmBody": NoValues
  "BackendLocation.confirmAction": NoValues
  "BackendLocation.restarting": NoValues
  "BackendLocation.switchingOverlay": NoValues
  "BackendLocation.switchFailed": NoValues
  "BackendLocation.notYet": NoValues
  "BackendLocation.restart": NoValues
  "BackendLocation.newerBackend": { version: unknown }
  "BackendLocation.notice": { distro: unknown }
  "BackendLocation.dismiss": NoValues
  "BackendLocation.problemWslUnavailable": NoValues
  "BackendLocation.problemWslUnavailableFix": NoValues
  "BackendLocation.problemWslUnknown": { distro: unknown }
  "BackendLocation.problemWslUnknownFix": NoValues
  "BackendLocation.problemDistroMissing": { distro: unknown }
  "BackendLocation.problemDistroMissingFix": NoValues
  "BackendLocation.problemWsl1": { distro: unknown }
  "BackendLocation.problemWsl1Fix": NoValues
  "BackendLocation.problemArch": { distro: unknown; arch: unknown }
  "BackendLocation.problemLogin": { distro: unknown }
  "BackendLocation.problemLoginFix": NoValues
  "BackendLocation.problemNodeMissing": { distro: unknown }
  "BackendLocation.problemNodeOld": { distro: unknown; version: unknown }
  "BackendLocation.problemNodeFound": { path: unknown }
  "BackendLocation.problemNodeFix": NoValues
  "BackendLocation.problemNodeNvm": NoValues
  "BackendLocation.problemNodeApt": NoValues
  "BackendLocation.problemNodeDownload": { distro: unknown }
  "BackendLocation.problemNodeDownloadSsh": { host: unknown }
  "BackendLocation.problemNodeDownloadFix": NoValues
  "BackendLocation.problemInstall": { distro: unknown }
  "BackendLocation.problemPty": { distro: unknown }
  "BackendLocation.problemPtyFix": NoValues
  "BackendLocation.problemPtyLoad": { distro: unknown }
  "BackendLocation.problemPtyLoadFix": NoValues
  "BackendLocation.problemStart": { distro: unknown }
  "BackendLocation.problemStartFix": { log: unknown }
  "BackendLocation.chooseDescriptionSsh": NoValues
  "BackendLocation.ssh": { host: unknown }
  "BackendLocation.sshOption": NoValues
  "BackendLocation.sshOptionDescription": NoValues
  "BackendLocation.sshHost": NoValues
  "BackendLocation.sshHostDescription": NoValues
  "BackendLocation.sshHostInvalid": NoValues
  "BackendLocation.sshConnect": NoValues
  "BackendLocation.cancel": NoValues
  "BackendLocation.confirmSsh": { host: unknown }
  "BackendLocation.fellBackSsh": { host: unknown }
  "BackendLocation.noticeSsh": { host: unknown }
  "BackendLocation.notYetSsh": NoValues
  "BackendLocation.problemSshUnavailable": NoValues
  "BackendLocation.problemSshUnavailableFix": NoValues
  "BackendLocation.problemSshHostKey": { host: unknown }
  "BackendLocation.problemSshHostKeyFix": NoValues
  "BackendLocation.problemSshAuth": { host: unknown }
  "BackendLocation.problemSshAuthFix": NoValues
  "BackendLocation.problemSshUnreachable": { host: unknown }
  "BackendLocation.problemSshUnreachableFix": NoValues
  "BackendLocation.problemSshSharedStorage": { host: unknown; filesystem: unknown }
  "BackendLocation.problemSshSharedStorageFix": NoValues
  "BackendLocation.acceptSharedStorage": NoValues
  "BackendLocation.saveServer": NoValues
  "BackendLocation.saveServerDescription": NoValues
  "BackendLocation.serverName": NoValues
  "BackendLocation.serverNameDescription": NoValues
  "BackendLocation.saveServerFailed": NoValues
  "BackendLocation.savedServer": NoValues
  "BackendLocation.unsavedServer": NoValues
  "BackendLocation.deleteServerLabel": { host: unknown }
  "BackendLocation.confirmDeleteServer": { host: unknown }
  "BackendLocation.deleteServer": NoValues
  "BackendLocation.deleteServerFailed": NoValues
  "BackendLocation.save": NoValues
  "BackendLocation.saveCurrentServerDescription": NoValues
  "BackendLocation.renameServerLabel": { host: unknown }
  "BackendLocation.renameServerFailed": NoValues
  "BackendLocation.switchConfirmOff": NoValues
  "BackendLocation.switchConfirmOffDescription": NoValues
  "BackendLocation.restoreSwitchConfirm": NoValues
  "BackendLocation.allowSharedStorage": NoValues
  "BackendLocation.allowSharedStorageDescription": { host: unknown }
  "BackendLocation.confirmSharedStorage": { host: unknown }
  "BackendLocation.confirmSharedStorageAction": NoValues
  "BackendLocation.problemOs": { host: unknown; os: unknown }
  "BackendLocation.problemArchSsh": { host: unknown; arch: unknown }
  "BackendLocation.problemLinger": { host: unknown }
  "BackendLocation.problemLingerFix": NoValues
  "BackendLocation.problemLoginSsh": { host: unknown }
  "BackendLocation.problemLoginSshFix": NoValues
  "BackendLocation.problemNodeMissingSsh": { host: unknown }
  "BackendLocation.problemNodeOldSsh": { host: unknown; version: unknown }
  "BackendLocation.problemNodeFixSsh": NoValues
  "BackendLocation.problemInstallSsh": { host: unknown }
  "BackendLocation.problemPtySsh": { host: unknown }
  "BackendLocation.problemPtySshFix": NoValues
  "BackendLocation.problemPtyLoadSsh": { host: unknown }
  "BackendLocation.problemStartSsh": { host: unknown }
  "BackendLocation.problemStartSshFix": { log: unknown }
  "StaleDaemon.notice": { bundle: unknown }
  "StaleDaemon.noticeUnknown": NoValues
  "StaleDaemon.idle": NoValues
  "StaleDaemon.busy": NoValues
  "StaleDaemon.replaceNow": NoValues
  "StaleDaemon.confirmStop": { list: unknown }
  "StaleDaemon.confirmAction": NoValues
  "StaleDaemon.replaceFailed": NoValues
  "Updates.title": NoValues
  "Updates.settings": NoValues
  "Updates.availableCount": { count: number | string }
  "Updates.none": NoValues
  "Updates.checkFailed": NoValues
  "Updates.agentInUse": NoValues
  "Updates.ignoreAgentVersion": NoValues
  "Updates.backendAgents": NoValues
  "Updates.upgradeInstructions": NoValues
  "Updates.updatedTo": { version: unknown }
  "Updates.noNotes": NoValues
  "Updates.highlights": NoValues
  "Updates.fullChangelog": NoValues
  "Updates.gotIt": NoValues
  "Updates.currentRelease": NoValues
  "Updates.badge": { count: number | string }
  "CloseConfirm.title": NoValues
  "CloseConfirm.description": NoValues
  "CloseConfirm.remember": NoValues
  "CloseConfirm.cancel": NoValues
  "CloseConfirm.quit": NoValues
  "CloseConfirm.minimizeToTray": NoValues
  "WindowTray.title": NoValues
  "WindowTray.closeActionLabel": NoValues
  "WindowTray.closeActionDescription": NoValues
  "WindowTray.optionTray": NoValues
  "WindowTray.optionQuit": NoValues
  "WindowTray.optionAsk": NoValues
  "Startup.title": NoValues
  "Startup.openAtLoginLabel": NoValues
  "Startup.openAtLoginDescription": NoValues
  "AgentProxy.title": NoValues
  "AgentProxy.description": NoValues
  "AgentProxy.disconnected": NoValues
  "AgentProxy.loading": NoValues
  "AgentProxy.loadingHint": NoValues
  "AgentProxy.onServer": NoValues
  "AgentProxy.globalTitle": NoValues
  "AgentProxy.mode": NoValues
  "AgentProxy.modeDescription": NoValues
  "AgentProxy.modeNone": NoValues
  "AgentProxy.modeSystem": NoValues
  "AgentProxy.modeManual": NoValues
  "AgentProxy.systemDetected": NoValues
  "AgentProxy.systemAvailable": NoValues
  "AgentProxy.systemNotFound": NoValues
  "AgentProxy.systemNotFoundHint": NoValues
  "AgentProxy.systemSourceWindows": NoValues
  "AgentProxy.systemSourceMac": NoValues
  "AgentProxy.systemSourceLinux": NoValues
  "AgentProxy.systemRefresh": NoValues
  "AgentProxy.systemRefreshing": NoValues
  "AgentProxy.envDetectedNote": { summary: unknown }
  "AgentProxy.address": NoValues
  "AgentProxy.addressDescription": NoValues
  "AgentProxy.advanced": NoValues
  "AgentProxy.advancedDescription": NoValues
  "AgentProxy.noProxyHint": NoValues
  "AgentProxy.unsavedChanges": NoValues
  "AgentProxy.saved": NoValues
  "AgentProxy.saving": NoValues
  "AgentProxy.save": NoValues
  "AgentProxy.reset": NoValues
  "AgentProxy.errorInvalidUrl": NoValues
  "AgentProxy.errorUnsupportedProtocol": NoValues
  "AgentProxy.errorInvalidNoProxy": NoValues
  "AgentProxy.testTitle": NoValues
  "AgentProxy.testDescription": NoValues
  "AgentProxy.testButton": NoValues
  "AgentProxy.testing": NoValues
  "AgentProxy.testDisabledNone": NoValues
  "AgentProxy.testOk": NoValues
  "AgentProxy.testOkDetail": { proxy: unknown; status: unknown; latency: unknown }
  "AgentProxy.testFailed": NoValues
  "AgentProxy.testErrNoProxy": NoValues
  "AgentProxy.testErrInvalidUrl": NoValues
  "AgentProxy.testErrUnsupported": NoValues
  "AgentProxy.testErrAuth": NoValues
  "AgentProxy.testErrRefused": NoValues
  "AgentProxy.testErrTimeout": NoValues
  "AgentProxy.testErrTls": NoValues
  "AgentProxy.testErrDns": NoValues
  "AgentProxy.testErrNetwork": NoValues
  "AgentProxy.testFailedVia": { proxy: unknown; latency: unknown }
  "AgentProxy.cliTitle": NoValues
  "AgentProxy.cliDescription": NoValues
  "AgentProxy.policyFollowGlobal": NoValues
  "AgentProxy.policyUseProxy": NoValues
  "AgentProxy.policyNoProxy": NoValues
  "AgentProxy.warningGlobalUnavailable": NoValues
  "AgentProxy.warningGlobalUnavailableHint": NoValues
  "AgentProxy.hintFollowEnv": NoValues
  "AgentProxy.hintFollowGlobal": NoValues
  "AgentProxy.hintUseProxy": NoValues
  "AgentProxy.hintNoProxy": NoValues
  "AgentProxy.notInstalledGroup": { count: unknown }
  "AgentProxy.notInstalledBadge": NoValues
  "AgentProxy.helpSummary": NoValues
  "AgentProxy.helpPriority": NoValues
  "AgentProxy.helpScope": NoValues
  "AgentProxy.helpTun": NoValues
  "AgentMemories.hint": NoValues
  "AgentMemories.offNote": NoValues
  "AgentMemories.review": NoValues
  "AgentMemories.reviewHint": NoValues
  "AgentMemories.quote": { text: unknown }
  "AgentMemories.add": NoValues
  "AgentMemories.clear": NoValues
  "AgentMemories.clearConfirm": { name: unknown; count: number | string }
  "AgentMemories.empty": NoValues
  "AgentMemories.pending": NoValues
  "AgentMemories.pendingHint": NoValues
  "AgentMemories.accept": NoValues
  "AgentMemories.loadFailed": { reason: unknown }
  "AgentMemories.unsavedFirst": NoValues
  "AgentMemories.replaces": { text: unknown }
  "AgentMemories.edit": NoValues
  "AgentMemories.remove": NoValues
  "AgentMemories.everywhere": NoValues
  "AgentMemories.everywhereDetail": NoValues
  "AgentMemories.capacity": { used: unknown; limit: unknown }
  "AgentMemories.capacityNearlyFull": { used: unknown; limit: unknown }
  "AgentMemories.source": NoValues
  "AgentMemories.sourceGone": NoValues
  "AgentMemories.text": NoValues
  "AgentMemories.placeholder": NoValues
  "AgentMemories.scope": NoValues
  "AgentMemories.callKept": { count: unknown }
  "AgentMemories.callWaiting": { count: unknown }
  "AgentMemories.callKeptAndWaiting": { kept: unknown; waiting: unknown }
  "AgentMemories.callOpen": NoValues
  "AgentMemories.leaveNote": NoValues
  "AgentMemories.noteLeft": NoValues
  "AgentMemories.noteTitle": { name: unknown }
  "AgentMemories.noteHint": NoValues
  "AgentMemories.thisProject": { name: unknown }
  "memoryTools.save": NoValues
  "memoryTools.saved": NoValues
  "memoryTools.notSaved": NoValues
  "memoryTools.forget": NoValues
  "memoryTools.forgotten": NoValues
  "memoryTools.notForgotten": NoValues
  "memoryTools.note": NoValues
  "memoryTools.noted": NoValues
  "memoryTools.notedFor": { name: unknown }
  "memoryTools.notNoted": NoValues
  "memoryTools.held": NoValues
  "memoryTools.heldApart": NoValues
  "memoryTools.heldGone": NoValues
  "memoryTools.already": NoValues
  "memoryTools.alreadyApart": NoValues
  "memoryTools.rewritten": NoValues
  "memoryTools.savedAnew": NoValues
  "memoryTools.notedHeld": NoValues
  "memoryTools.notedHeldFor": { name: unknown }
  "memoryTools.notedGoneFor": { name: unknown }
  "memoryTools.notedAlready": NoValues
  "memoryTools.notedAlreadyFor": { name: unknown }
  "memoryTools.accepted": NoValues
  "memoryTools.openMemory": NoValues
  "memoryTools.runSaved": { count: unknown }
  "memoryTools.runForgotten": { count: unknown }
  "memoryTools.runNoted": { count: unknown }
  "memoryTools.runAlready": { count: unknown }
  "memoryTools.runGone": { count: unknown }
  "memoryTools.runWaiting": { count: unknown }
  "Danmaku.title": NoValues
  "Danmaku.description": NoValues
  "Danmaku.enable": NoValues
  "Danmaku.enableDescription": NoValues
  "Danmaku.scope": NoValues
  "Danmaku.scopeDescription": NoValues
  "Danmaku.scopeCurrent": NoValues
  "Danmaku.scopeGlobal": NoValues
  "Danmaku.tone": NoValues
  "Danmaku.toneDescription": NoValues
  "Danmaku.toneRoast": NoValues
  "Danmaku.toneEncourage": NoValues
  "Danmaku.toneCustom": NoValues
  "Danmaku.customPrompt": NoValues
  "Danmaku.customPromptPlaceholder": NoValues
  "Danmaku.customPresets": NoValues
  "Danmaku.skinTitle": NoValues
  "Danmaku.skinMixed": NoValues
  "Danmaku.skinMixedDesc": NoValues
  "Danmaku.skinGlass": NoValues
  "Danmaku.skinGlassDesc": NoValues
  "Danmaku.skinNeon": NoValues
  "Danmaku.skinNeonDesc": NoValues
  "Danmaku.skinCinema": NoValues
  "Danmaku.skinCinemaDesc": NoValues
  "Danmaku.skinSticker": NoValues
  "Danmaku.skinStickerDesc": NoValues
  "Danmaku.layoutGroup": NoValues
  "Danmaku.presentation": NoValues
  "Danmaku.presentationDescription": NoValues
  "Danmaku.presentationReducedMotion": NoValues
  "Danmaku.presentationMixed": NoValues
  "Danmaku.presentationScroll": NoValues
  "Danmaku.presentationPopup": NoValues
  "Danmaku.areaPercent": NoValues
  "Danmaku.areaDescription": NoValues
  "Danmaku.areaValue": { percent: unknown }
  "Danmaku.areaThird": NoValues
  "Danmaku.maxVisible": NoValues
  "Danmaku.maxVisibleDescription": NoValues
  "Danmaku.maxVisibleUnit": { count: unknown }
  "Danmaku.density": NoValues
  "Danmaku.densityDescription": NoValues
  "Danmaku.densityQuiet": NoValues
  "Danmaku.densityMedium": NoValues
  "Danmaku.densityLively": NoValues
  "Danmaku.densityFlood": NoValues
  "Danmaku.sizePreset": NoValues
  "Danmaku.sizePresetDescription": NoValues
  "Danmaku.sizeMixed": NoValues
  "Danmaku.sizeSm": NoValues
  "Danmaku.sizeMd": NoValues
  "Danmaku.sizeLg": NoValues
  "Danmaku.sizeXl": NoValues
  "Danmaku.fontSize": NoValues
  "Danmaku.opacity": NoValues
  "Danmaku.speed": NoValues
  "Danmaku.aiGroup": NoValues
  "Danmaku.source": NoValues
  "Danmaku.sourceDescription": NoValues
  "Danmaku.sourceLocal": NoValues
  "Danmaku.sourceHybrid": NoValues
  "Danmaku.sourceAi": NoValues
  "Danmaku.route": NoValues
  "Danmaku.routeDescription": NoValues
  "Danmaku.routeAuto": NoValues
  "Danmaku.routeModelLabel": NoValues
  "Danmaku.routeModelAuto": { model: unknown }
  "Danmaku.routeAgentReady": NoValues
  "Danmaku.routeAgentNeedsSignIn": NoValues
  "Danmaku.routeMatchedAuto": { target: unknown; model: unknown }
  "Danmaku.routeMatchedAutoDefault": { target: unknown }
  "Danmaku.routeMatchedSelected": { target: unknown; model: unknown }
  "Danmaku.routeMatchedUnavailable": NoValues
  "Danmaku.providerOption": { name: unknown }
  "Danmaku.hourlyLimit": NoValues
  "Danmaku.hourlyLimitDescription": { used: unknown; limit: unknown }
  "Danmaku.tokenUsage": NoValues
  "Danmaku.tokenUsageEmpty": NoValues
  "Danmaku.tokenUsageFailedOnly": { failed: unknown }
  "Danmaku.tokenUsageSummary": { total: unknown; input: unknown; output: unknown; requests: unknown; today: unknown; todayRequests: unknown }
  "Danmaku.tokenUsageUnmeasured": { requests: unknown; todayRequests: unknown }
  "Danmaku.tokenUsageFailedCount": { failed: unknown }
  "Danmaku.tokenUsageCost": { cost: unknown }
  "Danmaku.tokenUsageLastModel": { model: unknown }
  "Danmaku.tokenUsageBadge": { tokens: unknown }
  "Danmaku.corpusSize": NoValues
  "Danmaku.corpusEmpty": NoValues
  "Danmaku.corpusClear": NoValues
  "Danmaku.corpusRefresh": NoValues
  "Danmaku.aiUnavailable": NoValues
  "Danmaku.previewTitle": NoValues
  "Danmaku.previewChatter": NoValues
  "Danmaku.previewProgress": NoValues
  "Danmaku.previewHighlight": NoValues
  "Danmaku.previewSpotlight": NoValues
  "Danmaku.previewMilestone": NoValues
  "Danmaku.previewAlert": NoValues
  "Danmaku.previewClear": NoValues
  "Danmaku.jumpView": NoValues
  "Danmaku.awaitingMore": { count: unknown }
  "Danmaku.dismiss": NoValues
  "Danmaku.statusTooltip": NoValues
  "Danmaku.statusPaused": NoValues
  "Danmaku.pause": NoValues
  "Danmaku.resume": NoValues
  "Danmaku.openSettings": NoValues
  "Danmaku.resetDefaults": NoValues
  "Danmaku.corpusTone": { tone: unknown; count: unknown; max: unknown }
  "Danmaku.badgeSquad": NoValues
  "Danmaku.badgeDelegation": NoValues
  "Danmaku.badgeGroup": NoValues
  "Danmaku.badgeBackgroundDone": NoValues
  "Danmaku.backlogSummary": { items: unknown }
  "Danmaku.backlogAwaiting": { count: unknown }
  "Danmaku.backlogFailed": { count: unknown }
  "Danmaku.backlogCompleted": { count: unknown }
  "Danmaku.previewSampleTitle": NoValues
  "Danmaku.previewSampleDone": NoValues
  "Voice.title": NoValues
  "Voice.description": NoValues
  "Voice.buttonLabel": NoValues
  "Voice.buttonTooltip": { keys: unknown }
  "Voice.holdTooltip": { keys: unknown }
  "Voice.stopTooltip": NoValues
  "Voice.preparing": NoValues
  "Voice.transcribing": NoValues
  "Voice.cancelLabel": NoValues
  "Voice.setupTitle": NoValues
  "Voice.setupLocalHint": NoValues
  "Voice.setupApiHint": NoValues
  "Voice.setupUnsupportedHint": NoValues
  "Voice.downloadNow": NoValues
  "Voice.downloading": NoValues
  "Voice.cancelDownload": NoValues
  "Voice.openSettings": NoValues
  "Voice.switchToApi": NoValues
  "Voice.stageDownloadingRuntime": { source: unknown }
  "Voice.stageExtractingRuntime": NoValues
  "Voice.stageDownloadingModel": { source: unknown }
  "Voice.stageExtractingModel": NoValues
  "Voice.stageVerifying": NoValues
  "Voice.sectionGeneral": NoValues
  "Voice.showButtonLabel": NoValues
  "Voice.showButtonDescription": NoValues
  "Voice.triggerModeLabel": NoValues
  "Voice.triggerModeDescription": NoValues
  "Voice.triggerToggle": NoValues
  "Voice.triggerHold": NoValues
  "Voice.deviceLabel": NoValues
  "Voice.deviceDescription": NoValues
  "Voice.deviceDefault": NoValues
  "Voice.refreshDevices": NoValues
  "Voice.shortcutLabel": NoValues
  "Voice.shortcutDescription": NoValues
  "Voice.editShortcut": NoValues
  "Voice.sectionEngine": NoValues
  "Voice.engineModeLabel": NoValues
  "Voice.engineModeDescription": NoValues
  "Voice.engineLocal": NoValues
  "Voice.engineApi": NoValues
  "Voice.languageLabel": NoValues
  "Voice.languageDescription": NoValues
  "Voice.langAuto": NoValues
  "Voice.langZh": NoValues
  "Voice.langEn": NoValues
  "Voice.langYue": NoValues
  "Voice.langJa": NoValues
  "Voice.langKo": NoValues
  "Voice.localStatusLabel": NoValues
  "Voice.localStatusDescription": NoValues
  "Voice.statusReady": { size: unknown }
  "Voice.statusPartial": { runtime: unknown; model: unknown }
  "Voice.statusNotInstalled": NoValues
  "Voice.installed": NoValues
  "Voice.missing": NoValues
  "Voice.downloadSourceLabel": NoValues
  "Voice.downloadSourceDescription": NoValues
  "Voice.sourceMirror": NoValues
  "Voice.sourceGithub": NoValues
  "Voice.reinstallLocal": NoValues
  "Voice.uninstallLocal": NoValues
  "Voice.uninstallConfirm": NoValues
  "Voice.customModelLabel": NoValues
  "Voice.customModelDescription": NoValues
  "Voice.pickModelDir": NoValues
  "Voice.clearCustomModel": NoValues
  "Voice.customModelInvalid": NoValues
  "Voice.manualLinksLabel": NoValues
  "Voice.manualLinksDescription": NoValues
  "Voice.linkRuntimeGithub": NoValues
  "Voice.linkModelMirrorHf": NoValues
  "Voice.linkModelMirrorMs": NoValues
  "Voice.linkModelGithub": NoValues
  "Voice.apiPresetLabel": NoValues
  "Voice.apiPresetDescription": NoValues
  "Voice.siliconflowNote": NoValues
  "Voice.groqRegionNote": NoValues
  "Voice.presetSiliconflow": NoValues
  "Voice.presetGroq": NoValues
  "Voice.presetOpenai": NoValues
  "Voice.presetCustom": NoValues
  "Voice.apiBaseUrlLabel": NoValues
  "Voice.apiBaseUrlLockedHint": NoValues
  "Voice.apiBaseUrlCustomHint": NoValues
  "Voice.apiModelLabel": NoValues
  "Voice.proxyModeLabel": NoValues
  "Voice.proxyModeDescription": NoValues
  "Voice.proxyAuto": NoValues
  "Voice.proxyDirect": NoValues
  "Voice.proxySystem": NoValues
  "Voice.apiKeyLabel": NoValues
  "Voice.apiKeyDescription": NoValues
  "Voice.apiKeyPlaceholder": NoValues
  "Voice.apiKeySavedPlaceholder": NoValues
  "Voice.apiKeySaved": NoValues
  "Voice.apiKeySave": NoValues
  "Voice.apiKeyClear": NoValues
  "Voice.apiGetKey": NoValues
  "Voice.apiTest": NoValues
  "Voice.apiTesting": NoValues
  "Voice.apiTestOk": { ms: unknown }
  "Voice.providerSiliconflow": NoValues
  "Voice.providerGroq": NoValues
  "Voice.providerOpenai": NoValues
  "Voice.providerCustom": NoValues
  "Voice.providerLocal": NoValues
  "Voice.quotaLabel": NoValues
  "Voice.quotaDescription": NoValues
  "Voice.quotaRefresh": NoValues
  "Voice.quotaChecking": NoValues
  "Voice.quotaNeedApiKey": NoValues
  "Voice.quotaUnsupported": NoValues
  "Voice.quotaSiliconflowFreeNoApi": NoValues
  "Voice.quotaOpenConsole": NoValues
  "Voice.quotaSiliconflowFree": { balance: unknown; total: unknown }
  "Voice.quotaSiliconflowPaid": { balance: unknown; total: unknown }
  "Voice.quotaSiliconflowExhausted": { total: unknown }
  "Voice.quotaGroqBoth": { requests: unknown; seconds: unknown }
  "Voice.quotaGroqRequests": { requests: unknown; limit: unknown }
  "Voice.quotaGroqAudio": { seconds: unknown }
  "Voice.quotaGroqActive": NoValues
  "Voice.quotaGroqExhausted": NoValues
  "Voice.autoFallbackLabel": NoValues
  "Voice.autoFallbackDescription": NoValues
  "Voice.backupStatusPrefix": NoValues
  "Voice.backupKeyReady": { name: unknown }
  "Voice.backupKeyMissing": { name: unknown }
  "Voice.backupLocalReady": NoValues
  "Voice.backupLocalMissing": NoValues
  "Voice.fallbackSwitched": { from: unknown; to: unknown }
  "Voice.sectionSegmentation": NoValues
  "Voice.livePreviewLabel": NoValues
  "Voice.livePreviewDescription": NoValues
  "Voice.apiLivePreviewDescription": NoValues
  "Voice.previewPrefix": NoValues
  "Voice.segmentationLabel": NoValues
  "Voice.segmentationDescription": NoValues
  "Voice.segTight": NoValues
  "Voice.segBalanced": NoValues
  "Voice.segRelaxed": NoValues
  "Voice.autoStopLabel": NoValues
  "Voice.autoStopDescription": NoValues
  "Voice.autoStop15": NoValues
  "Voice.autoStop30": NoValues
  "Voice.autoStopOff": NoValues
  "Voice.filterHallucinationsLabel": NoValues
  "Voice.filterHallucinationsDescription": NoValues
  "Voice.hotwordsLabel": NoValues
  "Voice.hotwordsDescription": NoValues
  "Voice.hotwordsPlaceholder": NoValues
  "Voice.errPermission": NoValues
  "Voice.errNoMic": NoValues
  "Voice.errDeviceBusy": NoValues
  "Voice.errNotInstalled": NoValues
  "Voice.errUnsupportedPlatform": NoValues
  "Voice.errApiKeyMissing": { provider: unknown }
  "Voice.errAuthFailed": NoValues
  "Voice.errQuotaExhausted": { provider: unknown }
  "Voice.errQuotaMissingFallback": { provider: unknown; missing: unknown }
  "Voice.errRateLimited": NoValues
  "Voice.errTimeout": NoValues
  "Voice.errGeneric": { detail: unknown }
  "Voice.dismissError": NoValues
  "Voice.desktopOnly": NoValues
  "DiscussionPresets.title": NoValues
  "DiscussionPresets.description": NoValues
  "DiscussionPresets.create": NoValues
  "DiscussionPresets.createHint": NoValues
  "DiscussionPresets.editTitle": { name: unknown }
  "DiscussionPresets.newTitle": NoValues
  "DiscussionPresets.copyTitle": NoValues
  "DiscussionPresets.back": NoValues
  "DiscussionPresets.search": NoValues
  "DiscussionPresets.empty": NoValues
  "DiscussionPresets.noSearchMatches": { query: unknown }
  "DiscussionPresets.start": NoValues
  "DiscussionPresets.edit": NoValues
  "DiscussionPresets.delete": NoValues
  "DiscussionPresets.deleteConfirm": { name: unknown }
  "DiscussionPresets.nameLabel": NoValues
  "DiscussionPresets.namePlaceholder": NoValues
  "DiscussionPresets.descriptionLabel": NoValues
  "DiscussionPresets.descriptionPlaceholder": NoValues
  "DiscussionPresets.formatSection": NoValues
  "DiscussionPresets.membersSection": NoValues
  "DiscussionPresets.membersHint": NoValues
  "DiscussionPresets.moveUp": NoValues
  "DiscussionPresets.moveDown": NoValues
  "DiscussionPresets.checkConfig": NoValues
  "DiscussionPresets.nameRequired": NoValues
  "DiscussionPresets.modelUnavailable": NoValues
  "DiscussionPresets.modelUnavailableHint": NoValues
  "DiscussionPresets.modelUnverified": NoValues
  "DiscussionPresets.modelUnverifiedHint": NoValues
  "DiscussionPresets.savedNote": NoValues
  "DiscussionPresets.metaSummary": { count: number | string; format: unknown }
  "DiscussionPresets.roundsShort": { rounds: number | string }
  "DiscussionPresets.revisionsShort": { rounds: number | string }
  "SaveDiscussionPreset.title": NoValues
  "SaveDiscussionPreset.hint": NoValues
  "SaveDiscussionPreset.save": NoValues
  "SaveDiscussionPreset.saving": NoValues
  "CodingRules.title": NoValues
  "CodingRules.description": NoValues
  "CodingRules.masterToggle": NoValues
  "CodingRules.masterToggleDescription": NoValues
  "CodingRules.disabledTitle": NoValues
  "CodingRules.disabledHint": NoValues
  "CodingRules.disabledSavedCount": { count: unknown }
  "CodingRules.turnOn": NoValues
  "CodingRules.emptyTitle": NoValues
  "CodingRules.emptyHint": NoValues
  "CodingRules.newRule": NoValues
  "CodingRules.editRule": NoValues
  "CodingRules.filter": NoValues
  "CodingRules.scopeAll": NoValues
  "CodingRules.scopeGlobal": NoValues
  "CodingRules.scopeProject": NoValues
  "CodingRules.workModeAll": NoValues
  "CodingRules.workModeDevelop": NoValues
  "CodingRules.workModeReadOnly": NoValues
  "CodingRules.precedenceSupplement": NoValues
  "CodingRules.precedenceOverride": NoValues
  "CodingRules.precedenceSupplementHint": NoValues
  "CodingRules.precedenceOverrideHint": NoValues
  "CodingRules.agentsAll": NoValues
  "CodingRules.agentsAllShort": NoValues
  "CodingRules.agentsSpecific": NoValues
  "CodingRules.agentsCount": { count: unknown }
  "CodingRules.deliverySystemAppend": NoValues
  "CodingRules.deliveryDeveloperInstructions": NoValues
  "CodingRules.deliveryFirstMessage": NoValues
  "CodingRules.skipDisabled": NoValues
  "CodingRules.skipProjectMismatch": NoValues
  "CodingRules.skipAgentMismatch": NoValues
  "CodingRules.skipWorkModeMismatch": NoValues
  "CodingRules.skipTriggerNotAlways": NoValues
  "CodingRules.skipBudgetExceeded": NoValues
  "CodingRules.skipFeatureOff": NoValues
  "CodingRules.skipConversationOptOut": NoValues
  "CodingRules.skipConversationDeselected": NoValues
  "CodingRules.skipProfileOptOut": NoValues
  "CodingRules.skipUnsupportedSession": NoValues
  "CodingRules.budgetSummary": { count: unknown; chars: unknown; max: unknown }
  "CodingRules.budgetRecommendedWarning": { recommended: unknown }
  "CodingRules.budgetExceededWarning": { max: unknown }
  "CodingRules.count": { count: unknown; total: unknown }
  "CodingRules.noMatches": NoValues
  "CodingRules.fieldName": NoValues
  "CodingRules.fieldNamePlaceholder": NoValues
  "CodingRules.fieldDescription": NoValues
  "CodingRules.fieldDescriptionPlaceholder": NoValues
  "CodingRules.fieldScope": NoValues
  "CodingRules.fieldProject": NoValues
  "CodingRules.fieldProjectPlaceholder": NoValues
  "CodingRules.fieldProjectCustom": NoValues
  "CodingRules.fieldProjectHint": NoValues
  "CodingRules.fieldPrecedence": NoValues
  "CodingRules.fieldWorkMode": NoValues
  "CodingRules.fieldAgents": NoValues
  "CodingRules.fieldAgentsHint": NoValues
  "CodingRules.fieldContent": NoValues
  "CodingRules.fieldContentPlaceholder": NoValues
  "CodingRules.fieldEnabled": NoValues
  "CodingRules.charsCount": { chars: unknown; max: unknown }
  "CodingRules.moveUp": NoValues
  "CodingRules.moveDown": NoValues
  "CodingRules.deleteNamed": { name: unknown }
  "CodingRules.disabledTag": NoValues
  "CodingRules.charsShort": { chars: unknown }
  "CodingRules.previewTitle": NoValues
  "CodingRules.previewHint": NoValues
  "CodingRules.previewNoProject": NoValues
  "CodingRules.previewLoading": NoValues
  "CodingRules.previewSummary": { applied: unknown; chars: unknown; budget: unknown; delivery: unknown }
  "CodingRules.previewEmpty": NoValues
  "CodingRules.previewRendered": NoValues
  "CodingRules.previewUnmatched": { count: unknown }
  "CodingRules.nativeTitle": NoValues
  "CodingRules.nativeHint": NoValues
  "CodingRules.nativeEmpty": NoValues
  "CodingRules.nativeProject": NoValues
  "CodingRules.nativeGlobal": NoValues
  "CodingRules.openFile": NoValues
  "CodingRules.profileInherit": NoValues
  "CodingRules.profileInheritOnHint": NoValues
  "CodingRules.profileInheritOffHint": NoValues
  "CodingRules.chipLabel": { count: unknown }
  "CodingRules.chipUpdated": NoValues
  "CodingRules.chipOff": NoValues
  "CodingRules.chipNone": NoValues
  "CodingRules.chipTooltipApplied": { count: unknown; delivery: unknown }
  "CodingRules.chipTooltipStale": NoValues
  "CodingRules.chipTooltipSkipped": { skipped: unknown }
  "CodingRules.chipTooltipOff": NoValues
  "CodingRules.chipTooltipNone": NoValues
  "CodingRules.stageRowSummary": { count: unknown; delivery: unknown; chars: unknown }
  "CodingRules.stageRowSkipped": { skipped: unknown }
  "CodingRules.stageRowZeroApplied": { skipped: unknown }
  "CodingRules.openInspector": NoValues
  "CodingRules.inspectorTab": NoValues
  "CodingRules.inspectorStage": NoValues
  "CodingRules.inspectorStaleBanner": NoValues
  "CodingRules.inspectorOptedOut": NoValues
  "CodingRules.inspectorNoSnapshot": NoValues
  "CodingRules.inspectorAppliedSection": { count: unknown }
  "CodingRules.inspectorSkippedSection": { count: unknown }
  "CodingRules.inspectorUnmatchedSection": { count: unknown }
  "CodingRules.inspectorManage": NoValues
  "CodingRules.inspectorChannelMeta": { delivery: unknown; chars: unknown; budget: unknown }
  "CodingRules.draftToggleLabel": NoValues
  "CodingRules.draftPopoverTitle": NoValues
  "CodingRules.draftProfileOptOut": NoValues
  "CodingRules.draftSkippedNote": NoValues
  "CodingRules.draftResetDefault": NoValues
  "CodingRules.draftSelectAll": NoValues
  "CodingRules.draftMoreRules": { count: unknown }
  "CodingRules.draftCustomHint": NoValues
  "CodingRules.draftNoneSelected": NoValues
  "CodingRules.importRules": NoValues
  "CodingRules.importDocument": NoValues
  "CodingRules.importFromNative": NoValues
  "CodingRules.importDialogTitle": NoValues
  "CodingRules.importDialogHint": NoValues
  "CodingRules.importDropPrompt": NoValues
  "CodingRules.importDropHint": NoValues
  "CodingRules.importPasteLabel": NoValues
  "CodingRules.importPastePlaceholder": NoValues
  "CodingRules.importPreviewHeading": { selected: unknown; total: unknown }
  "CodingRules.importReviewInForm": NoValues
  "CodingRules.importSaveSelected": { count: unknown }
  "CodingRules.importSaving": NoValues
  "CodingRules.importClearFiles": NoValues
  "CodingRules.importDuplicateTag": NoValues
  "CodingRules.importTargetScope": NoValues
  "CodingRules.importCountLimit": { existing: unknown; remaining: unknown; max: unknown }
  "CodingRules.importReplaceConfirm": NoValues
  "CodingRules.importLoadedFrom": { source: unknown }
  "CodingRules.importDropToFill": NoValues
  "CodingRules.importFormatMarkdown": NoValues
  "CodingRules.importFormatMdc": NoValues
  "CodingRules.importFormatText": NoValues
  "CodingRules.importFormatJson": NoValues
  "CodingRules.importFormatYaml": NoValues
  "CodingRules.importFormatHtml": NoValues
  "CodingRules.importFormatDocx": NoValues
  "CodingRules.importErrorEmpty": NoValues
  "CodingRules.importErrorTooLarge": NoValues
  "CodingRules.importErrorDocxTooLarge": NoValues
  "CodingRules.importErrorPdf": NoValues
  "CodingRules.importErrorLegacyDoc": NoValues
  "CodingRules.importErrorBinary": NoValues
  "CodingRules.importErrorInvalidDocx": NoValues
  "CodingRules.importErrorReadFailed": NoValues
  "CodingRules.importWarnTruncated": { field: unknown; limit: unknown }
  "CodingRules.importWarnUnmatchedAgents": { names: unknown }
  "CodingRules.importWarnGlobsIgnored": { globs: unknown }
  "CodingRules.importWarnEncodingFallback": { encoding: unknown }
  "CodingRules.importWarnConverted": { format: unknown }
  "CodingRules.importWarnProjectPathCleared": NoValues
  "CodingRules.importWarnFallbackRaw": { format: unknown }
  "CodingRules.nativeFilterAll": { count: unknown }
  "CodingRules.nativeFilterCurrent": { count: unknown }
  "CodingRules.nativeReadByCurrent": NoValues
  "CodingRules.trashNative": NoValues
  "CodingRules.trashingNative": NoValues
  "CodingRules.trashNativeConfirmTitle": NoValues
  "CodingRules.trashNativeConfirmUser": { path: unknown }
  "CodingRules.trashNativeConfirmProject": { path: unknown }
  "CodingRules.trashNativeConfirmButton": NoValues
  "CodingRules.trashNativeSuccess": { path: unknown }
  "CodingRules.trashNativeRemoteUnsupported": NoValues
  "CodingRules.trashNativeNotFound": NoValues
  "CodingRules.trashNativeCoreUnavailable": NoValues
  "CodingRules.trashNativeFailed": { detail: unknown }
  "CodingRules.trashNativeFailedGeneric": NoValues
  "PluginAccess.antumiHeading": NoValues
  "PluginAccess.antumiNone": NoValues
  "PluginAccess.declaredHeading": NoValues
  "PluginAccess.declaredNone": NoValues
  "PluginAccess.declaredSome": { parts: unknown }
  "PluginAccess.antumiCount": { count: number | string }
  "PluginAccess.siteCount": { count: number | string }
  "PluginAccess.fileCount": { count: number | string }
  "PluginAccess.processCount": { count: number | string }
  "PluginAccess.site": { origin: unknown }
  "PluginAccess.siteFromSettings": NoValues
  "PluginAccess.siteFromSettingsShort": NoValues
  "PluginAccess.fileRead": { path: unknown }
  "PluginAccess.fileWrite": { path: unknown }
  "PluginAccess.process": { name: unknown }
  "PluginAccess.remoteNote": NoValues
  "PluginAccess.missing": NoValues
  "PluginAccess.noCode": NoValues
  "PluginAccess.hasCode": NoValues
  "PluginAccess.contributionsHeading": NoValues
  "PluginAccess.skippedCount": { count: unknown }
  "PluginAccess.skippedReason": { reason: unknown }
  "PluginAccess.kindSkill": NoValues
  "PluginAccess.kindChatCommand": NoValues
  "PluginAccess.kindMcpServer": NoValues
  "PluginAccess.kindPet": NoValues
  "PluginAccess.installTitle": { name: unknown }
  "PluginAccess.installBody": { version: unknown; code: unknown }
  "PluginAccess.installNewTitle": { name: unknown; version: unknown }
  "PluginAccess.takesOver": { version: unknown }
  "PluginAccess.installNewBody": NoValues
  "PluginAccess.installConfirm": NoValues
  "PluginAccess.installConfirmAccess": NoValues
  "PluginAccess.updateTitle": { name: unknown; version: unknown }
  "PluginAccess.updateBody": NoValues
  "PluginAccess.updateConfirm": NoValues
  "PluginAccess.switchTitle": { name: unknown; version: unknown }
  "PluginAccess.switchBody": NoValues
  "PluginAccess.widenedTitle": { version: unknown }
  "PluginAccess.widenedBody": { name: unknown }
  "PluginAccess.widenedSwitch": NoValues
  "PluginAccess.bringsHeading": NoValues
  "PluginAccess.addedCode": NoValues
  "PluginAccess.addedMcpRemote": { name: unknown; url: unknown }
  "PluginAccess.addedMcpScript": { name: unknown }
  "PluginAccess.addedSignIn": { origin: unknown }
  "PluginAccess.addedEnv": { name: unknown }
  "PluginAccess.addedSkill": { path: unknown }
  "PluginAccess.addedChatCommand": { name: unknown }
  "PluginAccess.installFirstTitle": { name: unknown; version: unknown }
  "PluginAccess.installFirstBody": NoValues
  "PluginAccess.kindMarkdownTheme": NoValues
  "PluginAccess.kindPalette": NoValues
  "PluginAccess.overview": { parts: unknown }
  "PluginAccess.reason": { scope: unknown; why: unknown }
  "PluginAccess.reasonsHeading": NoValues
  "PluginAccess.otherCount": { count: number | string }
  "PluginAccess.addsSource": { name: unknown }
  "PluginAccess.addsPage": { name: unknown }
  "PluginAccess.addsPanel": { name: unknown }
  "PluginAccess.addsOverview": { name: unknown }
  "PluginAccess.addsCommand": { name: unknown }
  "PluginAccess.unknownItems": { count: number | string }
  "PluginAccess.addressLength": { count: unknown }
  "PluginAccess.grantCount": { count: number | string }
  "PluginAccess.mcpCount": { count: number | string }
  "PluginAccess.envCount": { count: number | string }
  "PluginAccess.signInCount": { count: number | string }
  "PluginAccess.skillCount": { count: number | string }
  "PluginAccess.commandCount": { count: number | string }
  "PluginAccess.olderBackend": NoValues
  "PluginMarket.moreMayFollow": NoValues
  "PluginMarket.title": NoValues
  "PluginMarket.kindSources": NoValues
  "PluginMarket.kindPages": NoValues
  "PluginMarket.kindSkills": NoValues
  "PluginMarket.kindChatCommands": NoValues
  "PluginMarket.kindMcpServers": NoValues
  "PluginMarket.kindPets": NoValues
  "PluginMarket.scanned": { version: unknown }
  "PluginMarket.unscanned": NoValues
  "PluginMarket.by": { author: unknown }
  "PluginMarket.install": NoValues
  "PluginMarket.authorPrompt": NoValues
  "PluginMarket.submit": NoValues
  "PluginMarket.search": NoValues
  "PluginMarket.empty": NoValues
  "PluginMarket.loading": NoValues
  "PluginMarket.refresh": NoValues
  "PluginMarket.refreshing": NoValues
  "PluginMarket.failed": { error: unknown }
  "PluginMarket.fromCache": NoValues
  "PluginMarket.fromSnapshot": NoValues
  "PluginMarket.pinnedBody": { version: unknown; code: unknown; at: unknown }
  "PluginMarket.unpinnedBody": NoValues
  "PluginMarket.flagged": { reason: unknown }
  "PluginMarket.browse": NoValues
  "PluginMarket.browseDescription": NoValues
  "PluginMarket.browseRecommendedDescription": NoValues
  "PluginMarket.shown": { count: unknown }
  "PluginMarket.installedOnly": NoValues
  "PluginMarket.back": NoValues
  "PluginMarket.repository": NoValues
  "PluginMarket.updatedOn": { date: unknown }
  "PluginMarket.contributes": { kinds: unknown }
  "PluginMarket.accessHeading": NoValues
  "PluginMarket.noAccessList": NoValues
  "PluginMarket.flaggedMark": NoValues
  "PluginDev.switch": NoValues
  "PluginDev.switchDescription": NoValues
  "PluginDev.load": NoValues
  "PluginDev.mark": NoValues
  "PluginDev.reload": NoValues
  "PluginDev.remove": NoValues
  "PluginDev.loaded": NoValues
  "PluginDev.reloaded": NoValues
  "PluginDev.removed": NoValues
  "PluginDev.confirmTitle": { name: unknown }
  "PluginDev.confirmBody": { version: unknown; code: unknown; path: unknown }
  "PluginDev.confirm": NoValues
  "PluginDev.loadDescription": NoValues
  "PluginDev.loadButton": NoValues
  "PluginSettingsForm.title": { name: unknown }
  "PluginSettingsForm.menu": NoValues
  "PluginSettingsForm.save": NoValues
  "PluginSettingsForm.saved": NoValues
  "PluginSettingsForm.loading": NoValues
  "PluginSettingsForm.loadFailed": NoValues
  "PluginSettingsForm.required": NoValues
  "PluginSettingsForm.invalidUrl": NoValues
  "PluginSettingsForm.invalidValue": NoValues
  "PluginSettingsForm.secretSet": NoValues
  "PluginSettingsForm.secretWillClear": NoValues
  "PluginSettingsForm.secretPlaceholder": NoValues
  "PluginSettingsForm.replace": NoValues
  "PluginSettingsForm.clear": NoValues
  "PluginSettingsForm.undo": NoValues
  "PluginSettingsForm.missingMark": NoValues
  "PluginEvents.heading": NoValues
  "PluginEvents.taskCreated": NoValues
  "PluginEvents.taskDeleted": NoValues
  "PluginEvents.taskStatusChanged": NoValues
  "PluginEvents.conversationCreated": NoValues
  "PluginEvents.conversationArchived": NoValues
  "PluginEvents.turnEnded": NoValues
  "PluginEvents.requestWaiting": NoValues
  "PluginEvents.pullRequestChanged": NoValues
  "PluginEvents.sourceItemArrived": NoValues
  "PluginEvents.sourceCommentArrived": NoValues
  "PluginEvents.quotaAlert": NoValues
  "PluginEvents.installed": NoValues
  "PluginEvents.updated": NoValues
  "PluginEvents.uninstalling": NoValues
  "PluginEvents.cron": { expression: unknown }
  "PluginEvents.everyDay": NoValues
  "PluginEvents.everyDays": { count: unknown }
  "PluginEvents.everyHour": NoValues
  "PluginEvents.everyHours": { count: unknown }
  "PluginEvents.everyMinutes": { count: unknown }
  "PluginEvents.paused": { error: unknown }
  "PluginEvents.resume": NoValues
  "PluginEvents.resumed": NoValues
  "PluginUninstall.dataQuestion": NoValues
  "PluginUninstall.keep": NoValues
  "PluginUninstall.keepHint": NoValues
  "PluginUninstall.delete": NoValues
  "PluginUninstall.deleteHint": NoValues
  "PluginCommands.ran": { title: unknown }
  "PluginCommands.failed": { plugin: unknown; title: unknown; message: unknown }
  "PluginCommands.running": { title: unknown }
  "PluginCommands.runningShort": NoValues
  "PluginView.moreActions": NoValues
  "PluginView.noData": NoValues
  "PluginView.unsupported": NoValues
  "PluginView.loading": NoValues
  "PluginView.failed": { message: unknown }
  "PluginView.noTarget": NoValues
  "PluginView.hidePanel": { title: unknown }
  "PluginView.panelOf": { title: unknown; name: unknown }
  "PluginView.frameNotAllowed": NoValues
  "PluginView.moreBadges": { count: unknown }
  "PluginView.cardFrom": { name: unknown }
  "PluginView.cardGone": NoValues
  "PluginLooks.fromPlugin": { name: unknown }
  "PluginLooks.pluginThemes": NoValues
  "PluginLooks.themeNote": NoValues
  "PluginLooks.missingTokens": { tokens: unknown }
  "PluginLooks.unknownTokens": { tokens: unknown }
  "PluginLooks.valueTooLong": { value: unknown }
  "PluginLooks.valueNotColour": { value: unknown }
  "PluginLooks.duplicateId": { id: unknown }
  "PluginLooks.refusedPalette": { plugin: unknown; path: unknown; reason: unknown }
  "PluginLooks.refusedTheme": { plugin: unknown; path: unknown; reason: unknown }
  "PluginMention.contextChip": { plugin: unknown; title: unknown }
  "PluginMention.chipHint": { plugin: unknown; title: unknown }
  "PluginMention.chipMenu": NoValues
  "PluginMention.openInBrowser": NoValues
  "PluginMention.badAnswer": NoValues
  "PluginMention.notKept": NoValues
  "PluginMention.resolveFailed": { title: unknown; error: unknown }
  "PluginMention.resolving": NoValues
  "PluginMention.sources": { labels: unknown }
  "PluginPromptContext.quoted": { text: unknown }
  "PluginPromptContext.more": NoValues
  "PluginPromptContext.keywords": { keywords: unknown }
  "PluginPromptContext.pattern": { pattern: unknown }
  "PluginPromptContext.or": NoValues
  "PluginPromptContext.when": { condition: unknown; label: unknown }
  "PluginPromptContext.paused": { error: unknown }
  "PluginPromptContext.resumed": NoValues
  "Native.ok": NoValues
  "Native.about": NoValues
  "Native.services": NoValues
  "Native.hide": NoValues
  "Native.hideOthers": NoValues
  "Native.showAll": NoValues
  "Native.show": NoValues
  "Native.quitAntumi": NoValues
  "Native.quit": NoValues
  "Native.file": NoValues
  "Native.closeWindow": NoValues
  "Native.edit": NoValues
  "Native.undo": NoValues
  "Native.redo": NoValues
  "Native.cut": NoValues
  "Native.copy": NoValues
  "Native.paste": NoValues
  "Native.pasteAndMatchStyle": NoValues
  "Native.delete": NoValues
  "Native.selectAll": NoValues
  "Native.view": NoValues
  "Native.reload": NoValues
  "Native.forceReload": NoValues
  "Native.toggleDevTools": NoValues
  "Native.actualSize": NoValues
  "Native.zoomIn": NoValues
  "Native.zoomOut": NoValues
  "Native.toggleFullScreen": NoValues
  "Native.window": NoValues
  "Native.minimize": NoValues
  "Native.zoom": NoValues
  "Native.bringAllToFront": NoValues
  "Native.closeWhat": NoValues
  "Native.minimizeToTray": NoValues
  "Native.cancel": NoValues
  "Native.rememberChoice": NoValues
  "Native.panelBrowser": NoValues
  "Native.panelFiles": NoValues
  "Native.panelGit": NoValues
  "Native.panelTerminal": NoValues
  "Native.chooseBackgroundImage": NoValues
  "Native.images": NoValues
  "Native.chooseVoiceModelFolder": NoValues
  "Native.invalidFilePath": NoValues
  "Native.readsFilesItself": NoValues
  "Native.tooLargeToPut": NoValues
  "Native.couldNotPut": { detail: unknown }
  "Native.otherMachineCannotReach": NoValues
  "Native.wslCannotReach": NoValues
  "Native.leave": NoValues
  "Native.stay": NoValues
  "Native.leaveSite": NoValues
  "Native.changesMayNotBeSaved": NoValues
  "Native.choosePluginDirectory": NoValues
  "Native.choosePluginZip": NoValues
  "Native.pluginZip": NoValues
  "Native.choosePetFolder": NoValues
  "Native.choosePetZip": NoValues
  "Native.petZip": NoValues
  "Native.chooseRepository": NoValues
  "Native.chooseExportedBookmarks": NoValues
  "Native.bookmarksPage": NoValues
  "Native.serverFolderCannotOpen": NoValues
  "Native.serverFileTooLarge": NoValues
  "Native.cannotOpenFile": { file: unknown }
  "Native.fileCannotBeOpened": NoValues
  "Native.appCannotOpenServerFiles": NoValues
  "Native.cannotOpenOnServer": { file: unknown }
  "Native.appNotFound": NoValues
  "Native.cannotOpenWith": { app: unknown; file: unknown }
  "Native.openLinkInNewTab": NoValues
  "Native.stopPageDialogs": NoValues
  "Native.copyLinkAddress": NoValues
  "Native.back": NoValues
  "Native.forward": NoValues
  "Native.copyPageAddress": NoValues
  "Native.allow": NoValues
  "Native.block": NoValues
  "Native.thisPage": NoValues
  "Native.permissionMedia": { site: unknown }
  "Native.permissionLocation": { site: unknown }
  "Native.permissionNotifications": { site: unknown }
  "Native.permissionOpenApp": { site: unknown }
  "Native.permissionClipboard": { site: unknown }
  "Native.permissionScreen": { site: unknown }
  "Native.permissionFiles": { site: unknown }
  "Native.permissionPointer": { site: unknown }
  "Native.permissionCookies": { site: unknown }
  "Native.permissionOther": { site: unknown; permission: unknown }
  "Webhook.tab": NoValues
  "Webhook.add": NoValues
  "Webhook.editTitle": NoValues
  "Webhook.edit": NoValues
  "Webhook.delete": NoValues
  "Webhook.confirm": { name: unknown }
  "Webhook.save": NoValues
  "Webhook.cancel": NoValues
  "Webhook.open": NoValues
  "Webhook.test": NoValues
  "Webhook.queued": NoValues
  "Webhook.resume": NoValues
  "Webhook.enabled": NoValues
  "Webhook.off": NoValues
  "Webhook.never": NoValues
  "Webhook.paused": NoValues
  "Webhook.privacy": NoValues
  "Webhook.dingLimit": NoValues
  "Webhook.name": NoValues
  "Webhook.platform": NoValues
  "Webhook.platform.dingtalk": NoValues
  "Webhook.platform.feishu": NoValues
  "Webhook.platform.lark": NoValues
  "Webhook.platform.wecom": NoValues
  "Webhook.platform.slack": NoValues
  "Webhook.url": NoValues
  "Webhook.secret": NoValues
  "Webhook.stored": NoValues
  "Webhook.clear": NoValues
  "Webhook.kinds": NoValues
  "Webhook.kind.waiting": NoValues
  "Webhook.kind.finishedAsking": NoValues
  "Webhook.kind.finished": NoValues
  "Webhook.kind.workFailed": NoValues
  "Webhook.kind.crashed": NoValues
  "Webhook.content": NoValues
  "Webhook.content.minimal": NoValues
  "Webhook.content.title": NoValues
  "Webhook.content.excerpt": NoValues
  "Webhook.result.sent": NoValues
  "Webhook.result.network": NoValues
  "Webhook.result.limited": NoValues
  "Webhook.result.signature": NoValues
  "Webhook.result.keyword": NoValues
  "Webhook.result.address": NoValues
  "Webhook.result.rejected": NoValues
  "Webhook.limit": NoValues
  "Webhook.storage": NoValues
  "Webhook.invalid": NoValues
  "Webhook.invalidSecret": NoValues
  "Webhook.missing": NoValues
}
