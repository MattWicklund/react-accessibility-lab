import { useEffect, useRef, useState } from "react";
import {
    Box,
    Button,
    Stepper,
    Step,
    StepLabel,
    Typography,
} from "@mui/material";

import AccessibilityInspector from "../../components/AccessibilityInspector";
import AccessibleModal from "./AccessibleModal";
import InaccessibleModal from "./InaccessibleModal";
import type { AccessibilityFinding } from "../../types/accessibility";
import { upsertFinding } from "../../utils/upsertFinding";

const steps = [
  'Experience',
  'Audit',
  'Remediate',
  'Verify',
];

const ModalExample = () => {
    const [isAccessibleModalOpen, setIsAccessibleModalOpen] = useState(false);
    const [isInaccessibleModalOpen, setIsInaccessibleModalOpen] = useState(false);
    const [activeStep, setActiveStep] = useState(0);
    const [auditFindings, setAuditFindings] =
        useState<AccessibilityFinding[]>([]);
    const [verificationFindings, setVerificationFindings] =
        useState<AccessibilityFinding[]>([]);
    const accessibleDialogRef = useRef<HTMLDivElement>(null);
    const inaccessibleDialogRef = useRef<HTMLDivElement>(null);
    const isModalOpen = isAccessibleModalOpen || isInaccessibleModalOpen;

    useEffect(() => {
        if (!isModalOpen) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            const dialogElement = isAccessibleModalOpen
                ? accessibleDialogRef.current
                : inaccessibleDialogRef.current;

            if (!dialogElement) {
                return;
            }

            const activeElement = document.activeElement;
            const isFocusInsideDialog = dialogElement.contains(activeElement);

            const finding: AccessibilityFinding = {
                id: 'dialog-focus',
                status: isFocusInsideDialog ? 'pass' : 'fail',
                title: isFocusInsideDialog
                    ? 'Focus moved inside the dialog'
                    : 'Focus remained outside the dialog',
                description: isFocusInsideDialog
                    ? 'Opening the dialog moved keyboard focus inside it.'
                    : 'Opening the dialog did not move keyboard focus inside it.',
                ...(!isFocusInsideDialog && {
                    impact:
                        'Keyboard users may continue interacting with background content.',
                }),
            };

            if (isAccessibleModalOpen) {
								setVerificationFindings((previous) =>
										upsertFinding(previous, finding)
								);
						} else {
								setAuditFindings((previous) =>
										upsertFinding(previous, finding)
								);
						}
        });

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [isAccessibleModalOpen, isModalOpen]);

		useEffect(() => {
    if (!isModalOpen) {
        return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Tab') {
            return;
        }

        console.log(
            event.shiftKey ? 'Shift + Tab' : 'Tab',
            document.activeElement
        );
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
        document.removeEventListener('keydown', handleKeyDown, true);
    };
		}, [isModalOpen]);

    const handleBack = () => {
        setActiveStep((step) => Math.max(0, step - 1));
    };

    const handleNext = () => {
        setActiveStep((step) => Math.min(steps.length - 1, step + 1));
    };

    return (
        <Box sx={{ mt: 4 }}>
            <Typography component="h2" variant="h4" gutterBottom>
                Modal Case Study
            </Typography>
            <Typography color="text.secondary">
                This example demonstrates the difference between an accessible modal and an inaccessible modal.
            </Typography>
            <Stepper activeStep={activeStep} sx={{ mt: 3, mb: 5 }}>
                {steps.map((label) => (
                    <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                    </Step>
                ))}
            </Stepper>
            {activeStep === 0 && (
                <Button
                    variant="contained"
                    onClick={() => setIsInaccessibleModalOpen(true)}
                    sx={{ mt: 4 }}
                >
                    Open demo dialog
                </Button>
            )}
            {activeStep === 1 && (
                <Typography color="text.secondary">
                    Placeholder content for the audit step.
                </Typography>
            )}
            {activeStep === 2 && (
                <Typography color="text.secondary">
                    Placeholder content for the remediation step.
                </Typography>
            )}
            {activeStep === 3 && (
                <Button
                    variant="contained"
                    onClick={() => setIsAccessibleModalOpen(true)}
                    sx={{ mt: 4 }}
                >
                    Open demo dialog
                </Button>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                    onClick={handleBack}
                    disabled={activeStep === 0 || isModalOpen}
                >
                    Back
                </Button>
                <Button
                    onClick={handleNext}
                    disabled={activeStep === steps.length - 1 || isModalOpen}
                >
                    Next
                </Button>
            </Box>
            <Box
                aria-hidden={isModalOpen}
                sx={isModalOpen ? {
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    width: { xs: 'calc(100vw - 32px)', sm: 420 },
                    maxWidth: 'calc(100vw - 32px)',
                    maxHeight: '40vh',
                    overflowY: 'auto',
                    pointerEvents: 'none',
                    zIndex: (theme) => theme.zIndex.modal + 1,
                } : undefined}
            >
                <AccessibilityInspector
                    findings={
                        activeStep === 3 ? verificationFindings : auditFindings
                    }
                />
            </Box>
            <AccessibleModal
                open={isAccessibleModalOpen}
                onClose={() => setIsAccessibleModalOpen(false)}
                dialogRef={accessibleDialogRef}
            />
            <InaccessibleModal
                open={isInaccessibleModalOpen}
                onClose={() => setIsInaccessibleModalOpen(false)}
                dialogRef={inaccessibleDialogRef}
            />
        </Box>
    );
};

export default ModalExample;
