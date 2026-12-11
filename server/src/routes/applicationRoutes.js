import { Router } from 'express';
import * as ctrl from '../controllers/applicationController.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.route('/').get(ctrl.listApplications).post(ctrl.createApplication);
router.get('/stats', ctrl.getStats); // must be declared before '/:id'
router
  .route('/:id')
  .all(validateObjectId)
  .get(ctrl.getApplication)
  .put(ctrl.updateApplication)
  .delete(ctrl.deleteApplication);

export default router;
