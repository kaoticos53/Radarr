import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from 'Components/Alert';
import CheckInput from 'Components/Form/CheckInput';
import NumberInput from 'Components/Form/NumberInput';
import SelectInput, { SelectInputOption } from 'Components/Form/SelectInput';
import TextInput from 'Components/Form/TextInput';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import { kinds, sizes } from 'Helpers/Props';
import { CheckInputChanged, InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import { getDetectedAttributeBadges, SearchFilter } from '../SearchFilter';
import { useTestSearchFilter } from '../useSearchFilters';
import styles from '../EditSearchFilterModalContent.css';

interface SearchFilterTesterSectionProps {
  defaultIndexerId: number;
  resetToken: unknown;
  buildFilterPayload: () => SearchFilter | Omit<SearchFilter, 'id'>;
}

function SearchFilterTesterSection({
  defaultIndexerId,
  resetToken,
  buildFilterPayload,
}: SearchFilterTesterSectionProps) {
  const testMutation = useTestSearchFilter();
  const [isExpanded, setIsExpanded] = useState(false);
  const [testTitle, setTestTitle] = useState(
    'Movie.2024.2160p.UHD.BluRay.DoVi.HEVC.TrueHD.7.1-GRP'
  );
  const [testSizeGb, setTestSizeGb] = useState<number | null>(10);
  const [testSeeders, setTestSeeders] = useState<number | null>(10);
  const [testAgeDays, setTestAgeDays] = useState<number | null>(1);
  const [testProtocol, setTestProtocol] = useState<'usenet' | 'torrent'>(
    'torrent'
  );
  const [testFreeleech, setTestFreeleech] = useState(false);

  useEffect(() => {
    testMutation.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken]);

  const protocolOptions: SelectInputOption[] = useMemo(
    () => [
      { key: 'torrent', value: 'Torrent' },
      { key: 'usenet', value: 'Usenet' },
    ],
    []
  );

  const resultKind = useMemo(() => {
    if (!testMutation.data) {
      return kinds.INFO;
    }

    switch (testMutation.data.effectiveAction) {
      case 'accept':
        return kinds.SUCCESS;
      case 'reject':
        return kinds.WARNING;
      default:
        return kinds.DANGER;
    }
  }, [testMutation.data]);

  const resultTitle = useMemo(() => {
    if (!testMutation.data) {
      return '';
    }

    switch (testMutation.data.effectiveAction) {
      case 'accept':
        return translate('SearchFilterTestAccepted');
      case 'reject':
        return translate('SearchFilterTestRejected');
      case 'hide':
        return translate('SearchFilterTestHidden');
      default:
        return translate('SearchFilterTestInvalid');
    }
  }, [testMutation.data]);

  const handleToggleExpanded = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const handleTitleChange = useCallback(({ value }: InputChanged<string>) => {
    setTestTitle(value);
  }, []);

  const handleSizeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      setTestSizeGb(value);
    },
    []
  );

  const handleSeedersChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      setTestSeeders(value);
    },
    []
  );

  const handleAgeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      setTestAgeDays(value);
    },
    []
  );

  const handleProtocolChange = useCallback(
    ({ value }: InputChanged<string>) => {
      setTestProtocol(value === 'usenet' ? 'usenet' : 'torrent');
    },
    []
  );

  const handleFreeleechChange = useCallback(({ value }: CheckInputChanged) => {
    setTestFreeleech(value);
  }, []);

  const handleTestPress = useCallback(() => {
    if (!testTitle.trim()) {
      return;
    }

    testMutation.mutate({
      filter: buildFilterPayload(),
      releaseTitle: testTitle.trim(),
      sizeGb: testSizeGb,
      seeders: testSeeders,
      ageDays: testAgeDays,
      protocol: testProtocol,
      freeleech: testFreeleech,
      indexerId: defaultIndexerId,
    });
  }, [
    buildFilterPayload,
    defaultIndexerId,
    testAgeDays,
    testFreeleech,
    testMutation,
    testProtocol,
    testSeeders,
    testSizeGb,
    testTitle,
  ]);

  const detectedBadges = useMemo(
    () => getDetectedAttributeBadges(testMutation.data),
    [testMutation.data]
  );

  return (
    <div className={styles.section}>
      <div className={styles.testHeader}>
        <div className={styles.sectionTitle}>
          {translate('SearchFilterTestSection')}
        </div>

        <Button
          kind={isExpanded ? kinds.PRIMARY : kinds.DEFAULT}
          size={sizes.SMALL}
          onPress={handleToggleExpanded}
        >
          {translate('SearchFilterTestButton')}
        </Button>
      </div>

      {isExpanded ? (
        <div className={styles.testPanel}>
          <div className={styles.field}>
            <span className={styles.label}>
              {translate('SearchFilterTestReleaseTitle')}
            </span>
            <TextInput
              name="testTitle"
              value={testTitle}
              placeholder={translate('SearchFilterTestReleaseTitlePlaceholder')}
              onChange={handleTitleChange}
            />
          </div>

          <div className={styles.grid}>
            <div className={styles.field}>
              <span className={styles.label}>{translate('Protocol')}</span>
              <SelectInput
                name="testProtocol"
                value={testProtocol}
                values={protocolOptions}
                onChange={handleProtocolChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('SizeGb')}</span>
              <NumberInput
                name="testSizeGb"
                value={testSizeGb}
                isFloat={true}
                min={0}
                onChange={handleSizeChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('Seeders')}</span>
              <NumberInput
                name="testSeeders"
                value={testSeeders}
                min={0}
                onChange={handleSeedersChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('Age')}</span>
              <NumberInput
                name="testAgeDays"
                value={testAgeDays}
                min={0}
                onChange={handleAgeChange}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{translate('FreeleechOnly')}</span>
              <CheckInput
                name="testFreeleech"
                value={testFreeleech}
                onChange={handleFreeleechChange}
              />
            </div>
          </div>

          <div className={styles.testActions}>
            <SpinnerButton
              kind={kinds.PRIMARY}
              size={sizes.SMALL}
              isSpinning={testMutation.isPending}
              isDisabled={!testTitle.trim()}
              onPress={handleTestPress}
            >
              {translate('SearchFilterTestButton')}
            </SpinnerButton>
          </div>

          {testMutation.error ? (
            <Alert kind={kinds.DANGER} className={styles.testResultAlert}>
              {testMutation.error.message}
            </Alert>
          ) : null}

          {testMutation.data ? (
            <Alert kind={resultKind} className={styles.testResultAlert}>
              <div>
                <strong>{resultTitle}</strong>
                {testMutation.data.reason
                  ? ` — ${testMutation.data.reason}`
                  : null}
              </div>

              <div className={styles.helpText}>
                {translate('SearchFilterTestDetectedAttributes')}
              </div>

              <div className={styles.detectedAttributes}>
                {detectedBadges.map((badge) => (
                  <span key={badge} className={styles.attributeBadge}>
                    {badge}
                  </span>
                ))}
              </div>
            </Alert>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default SearchFilterTesterSection;
